import { useState } from 'react'
import { formatoRD, guardarSimulacion } from './mercado'
import type { ResultadoSimulacion } from './mercado'

// ======================================================
//  Las Cuatro Mareas: cuatro semanas de juego manejando dinero.
//  Cada semana entra una cantidad, se pagan las necesidades (pasaje y merienda),
//  aparece una tentación o un imprevisto y el joven decide cuánto aparta.
//  Ningún resultado depende de la suerte: la apuesta siempre se pierde.
// ======================================================

const INGRESO = 500
const NECESIDADES = 200
const META = 500

const METAS = ['Unos audífonos', 'Una salida con tus amistades', 'Un regalo para alguien', 'Un curso corto']

interface Opcion {
  id: string
  texto: string
  costo: number // lo que sale del bolsillo esta semana
  alFinal?: number // lo que se paga al terminar (deudas, compras atrasadas)
  sabia: boolean
  porque: string
}

const SEMANAS: { quien: string; titulo: string; texto: string; opciones: Opcion[] }[] = [
  {
    quien: 'La Vitrina',
    titulo: 'Oferta relámpago',
    texto: 'Una gorra de marca, «solo por hoy», a RD$200. Todo tu grupo la tiene.',
    opciones: [
      { id: 'comprar', texto: 'Comprarla ya', costo: 200, sabia: false, porque: 'Te la llevaste… y a la semana sacaron otra edición. El «solo por hoy» era para que no pensaras.' },
      { id: 'esperar', texto: 'Esperar 48 horas', costo: 0, sabia: true, porque: 'A los dos días ya no te interesaba tanto. Esos RD$200 siguen siendo tuyos.' },
    ],
  },
  {
    quien: 'La Esquina',
    titulo: 'Una apuesta «segura»',
    texto: 'Tu pana te dice: «Mete RD$150 en el partido de esta noche. Paga diez veces».',
    opciones: [
      { id: 'apostar', texto: 'Apostar, a ver si pego', costo: 150, sabia: false, porque: 'Perdiste. Así pasa casi siempre: la casa gana a la larga. Además, apostar es ilegal antes de los 18.' },
      { id: 'no-apostar', texto: 'No, gracias', costo: 0, sabia: true, porque: 'Tu pana perdió lo suyo. Tú sigues con tu plan.' },
    ],
  },
  {
    quien: 'El Cyber',
    titulo: 'Un premio por mensaje',
    texto: 'Te llega un mensaje: «¡Ganaste un celular! Paga RD$200 de envío en este enlace».',
    opciones: [
      { id: 'pagar', texto: 'Pagar el envío', costo: 200, sabia: false, porque: 'El celular nunca llegó. Era una estafa.' },
      { id: 'bloquear', texto: 'Bloquear y borrar', costo: 0, sabia: true, porque: 'Bien visto: si no participaste en ningún sorteo, no ganaste nada.' },
      { id: 'preguntar', texto: 'Preguntarle a alguien de confianza', costo: 0, sabia: true, porque: 'Te confirmaron que era una estafa. Preguntar siempre ayuda.' },
    ],
  },
  {
    quien: 'La Alcancía',
    titulo: 'Un imprevisto',
    texto: 'Se te rompe el cargador del celular y lo necesitas para las tareas. Cuesta RD$250.',
    opciones: [
      { id: 'pagarlo', texto: 'Pagarlo con lo que tengo', costo: 250, sabia: true, porque: 'Era una necesidad y la cubriste con tu dinero. Para eso sirve tener un ahorrito para emergencias.' },
      { id: 'prestamista', texto: 'Pedirle al prestamista del barrio', costo: 0, alFinal: 375, sabia: false, porque: 'Te prestó RD$250… pero al final hay que devolverle RD$375. Los intereses se comen tu ahorro.' },
      { id: 'aguantar', texto: 'Aguantar sin cargador', costo: 0, alFinal: 300, sabia: false, porque: 'Te atrasaste con las tareas y al final tuviste que comprarlo igual, más caro (RD$300). Lo que necesitas para estudiar es una necesidad.' },
    ],
  },
]

type Fase = 'inicio' | 'evento' | 'reparto' | 'final'

interface Props {
  // resultado = null si salió sin terminar
  onTerminar: (resultado: ResultadoSimulacion | null) => void
}

export function CuatroMareas({ onTerminar }: Props) {
  const [fase, setFase] = useState<Fase>('inicio')
  const [meta, setMeta] = useState<string | null>(null)
  const [semana, setSemana] = useState(0)
  const [bolsillo, setBolsillo] = useState(0)
  const [alcancia, setAlcancia] = useState(0)
  const [elegida, setElegida] = useState<Opcion | null>(null)
  const [decisiones, setDecisiones] = useState<Record<string, string>>({})
  const [alFinal, setAlFinal] = useState<{ texto: string; monto: number }[]>([])
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const evento = SEMANAS[semana]
  const deuda = alFinal.reduce((t, d) => t + d.monto, 0)
  const ahorroFinal = Math.max(0, alcancia - deuda)
  const lograda = ahorroFinal >= META

  function empezarSemana(n: number) {
    setSemana(n)
    setBolsillo((b) => b + INGRESO - NECESIDADES)
    setElegida(null)
    setFase('evento')
  }

  function elegir(o: Opcion) {
    setElegida(o)
    setBolsillo((b) => b - o.costo)
    setDecisiones((d) => ({ ...d, [`semana${semana + 1}`]: o.id }))
    if (o.alFinal) setAlFinal((l) => [...l, { texto: o.id === 'prestamista' ? 'Pago al prestamista' : 'Cargador, más caro', monto: o.alFinal! }])
  }

  // Lo que se puede apartar con lo que queda en el bolsillo (lo demás se va en gustitos)
  const opcionesReparto = (() => {
    const r = bolsillo
    if (r <= 0) return [{ id: 'nada', texto: 'No me quedó nada para apartar', aparta: 0 }]
    const lista = []
    if (r >= 100) lista.push({ id: 'casi-todo', texto: `Apartar ${formatoRD(r - 50)} y darme un gustito de ${formatoRD(50)}`, aparta: r - 50 })
    else lista.push({ id: 'todo', texto: `Apartar los ${formatoRD(r)}`, aparta: r })
    if (r >= 100) {
      const mitad = Math.floor(r / 2 / 50) * 50
      lista.push({ id: 'mitad', texto: `Apartar la mitad (${formatoRD(mitad)}) y gastarme el resto`, aparta: mitad })
    }
    lista.push({ id: 'nada', texto: 'No apartar nada: me lo gasto todo', aparta: 0 })
    return lista
  })()

  function repartir(id: string, aparta: number) {
    setAlcancia((a) => a + aparta)
    setBolsillo(0)
    setDecisiones((d) => ({ ...d, [`reparto${semana + 1}`]: id }))
    if (semana < SEMANAS.length - 1) empezarSemana(semana + 1)
    else setFase('final')
  }

  async function terminar() {
    setGuardando(true)
    setError('')
    const resultado: ResultadoSimulacion = { ahorro: ahorroFinal, meta: META, lograda, decisiones: { ...decisiones, meta: meta ?? '' } }
    const ok = await guardarSimulacion(resultado)
    setGuardando(false)
    if (!ok) {
      setError('No pudimos guardar tu resultado. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(resultado)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Las Cuatro Mareas">
      <article className="bitacora taller mareas">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Mercado de las Mareas · Doña Perla</p>
            <h1>Las Cuatro Mareas</h1>
          </div>
          {fase !== 'final' && (
            <button className="opcion" onClick={() => onTerminar(null)}>
              Salir
            </button>
          )}
        </header>

        {fase !== 'inicio' && (
          <div className="mareas-cuentas" aria-live="polite">
            <span>
              <small>Semana</small>
              <strong>{fase === 'final' ? 4 : semana + 1} de 4</strong>
            </span>
            <span>
              <small>En el bolsillo</small>
              <strong>{formatoRD(bolsillo)}</strong>
            </span>
            <span>
              <small>En la alcancía</small>
              <strong>{formatoRD(alcancia)}</strong>
            </span>
            <span>
              <small>Meta</small>
              <strong>{formatoRD(META)}</strong>
            </span>
            <div className="mareas-barra" aria-hidden="true">
              <div style={{ width: `${Math.min(100, (alcancia / META) * 100)}%` }} />
            </div>
          </div>
        )}

        {fase === 'inicio' && (
          <section>
            <p className="bitacora-nota">
              Durante cuatro semanas de juego te entran {formatoRD(INGRESO)} cada semana. El pasaje y la merienda
              ({formatoRD(NECESIDADES)}) se pagan primero: son necesidades. Con lo demás decides tú.
            </p>
            <h3>¿Para qué vas a ahorrar en el juego? La meta es {formatoRD(META)}.</h3>
            <div className="opciones">
              {METAS.map((m) => (
                <button key={m} className={meta === m ? 'opcion activa' : 'opcion'} onClick={() => setMeta(m)}>
                  {m}
                </button>
              ))}
            </div>
            <button className="creador-guardar" disabled={!meta} onClick={() => empezarSemana(0)}>
              Empezar la primera semana
            </button>
          </section>
        )}

        {fase === 'evento' && (
          <section className="mareas-semana">
            <p className="mareas-entrada">
              Entraron {formatoRD(INGRESO)} · Pasaje y merienda: −{formatoRD(NECESIDADES)}
            </p>
            <p className="bitacora-antetitulo">{evento.quien}</p>
            <h2>{evento.titulo}</h2>
            <p>{evento.texto}</p>
            {!elegida ? (
              <div className="opciones mareas-opciones">
                {evento.opciones.map((o) => (
                  <button key={o.id} className="opcion" onClick={() => elegir(o)}>
                    {o.texto}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <p className={elegida.sabia ? 'mareas-respuesta buena' : 'mareas-respuesta'}>{elegida.porque}</p>
                <button className="creador-guardar" onClick={() => setFase('reparto')}>
                  Seguir
                </button>
              </>
            )}
          </section>
        )}

        {fase === 'reparto' && (
          <section className="mareas-semana">
            <h2>Fin de la semana {semana + 1}</h2>
            <p>
              Te quedan {formatoRD(bolsillo)} en el bolsillo. Lo que no apartes se va en gustitos: recargas, picaderas,
              salidas. ¿Cuánto apartas para tu meta?
            </p>
            <div className="opciones mareas-opciones">
              {opcionesReparto.map((o) => (
                <button key={o.id} className="opcion" onClick={() => repartir(o.id, o.aparta)}>
                  {o.texto}
                </button>
              ))}
            </div>
          </section>
        )}

        {fase === 'final' && (
          <section className="mareas-final">
            <h2>{lograda ? '¡Llegaste a la meta!' : 'Esta vez no llegaste a la meta'}</h2>
            <p>
              En la alcancía juntaste {formatoRD(alcancia)}.
              {alFinal.map((d) => (
                <span key={d.texto}>
                  {' '}
                  {d.texto}: −{formatoRD(d.monto)}.
                </span>
              ))}{' '}
              Te quedan <strong>{formatoRD(ahorroFinal)}</strong> de los {formatoRD(META)} para {meta?.toLowerCase()}.
            </p>
            <ul className="mareas-resumen">
              {SEMANAS.map((s, i) => {
                const o = s.opciones.find((x) => x.id === decisiones[`semana${i + 1}`])
                return (
                  <li key={s.titulo} className={o?.sabia ? 'buena' : undefined}>
                    <strong>{s.titulo}:</strong> {o?.texto}
                  </li>
                )
              })}
            </ul>
            <p className="bitacora-nota">
              {lograda
                ? 'Apartar primero y decirle que no a lo que no hacía falta: así se llega.'
                : 'Mira en qué se fue el dinero. Cada «no» a tiempo es un paso más cerca de la meta.'}
            </p>
            {error && <p className="auth-error">{error}</p>}
            <button className="creador-guardar" disabled={guardando} onClick={() => void terminar()}>
              {guardando ? 'Guardando…' : 'Contárselo a Doña Perla'}
            </button>
          </section>
        )}
      </article>
    </div>
  )
}
