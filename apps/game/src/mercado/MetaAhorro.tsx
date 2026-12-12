import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { OBSTACULOS, aporteSemanal, formatoRD, guardarMetaAhorro } from './mercado'

// ======================================================
//  Faro de las Mareas: el joven se pone una meta de ahorro de verdad
//  (para qué, cuánto y en cuántas semanas) y un plan para lo que pueda frenarla.
//  Se guarda y se traza como ruta del Diario (área Dinero).
// ======================================================

const IDEAS = ['Unos audífonos', 'Un curso', 'Ayudar en mi casa', 'Una salida con mis amistades', 'Mi propio celular', 'Algo para mis estudios']
const SEMANAS = [4, 8, 12, 16, 24, 52]
const GRAVEDAD: Record<string, number> = { ninguno: 0, moderado: 1, alto: 2 }

interface Props {
  // guardado = true si se guardó la meta (entonces se enciende el faro); nivel = riesgo del texto escrito
  onTerminar: (guardado: boolean, nivel: string) => void
}

export function MetaAhorro({ onTerminar }: Props) {
  const [paso, setPaso] = useState(0)
  const [para, setPara] = useState('')
  const [monto, setMonto] = useState('')
  const [semanas, setSemanas] = useState(12)
  const [obstaculo, setObstaculo] = useState<string | null>(null)
  const [plan, setPlan] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [fueraDelDiario, setFueraDelDiario] = useState<string | null>(null) // nivel, si no cupo en el Diario

  const cantidad = Math.round(Number(monto.replace(/[^\d]/g, '')))
  const montoValido = cantidad >= 100 && cantidad <= 500000
  const aporte = montoValido ? aporteSemanal({ para, monto: cantidad, semanas }) : 0
  const textoObstaculo = OBSTACULOS.find((o) => o.id === obstaculo)?.texto ?? ''

  async function guardar() {
    setGuardando(true)
    setError('')
    const meta = { para: para.trim(), monto: cantidad, semanas }
    const nivelMeta = await guardarMetaAhorro(meta)
    if (nivelMeta === null) {
      setGuardando(false)
      setError('No pudimos guardar tu meta. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    const fecha = new Date(Date.now() + semanas * 7 * 86400000).toISOString().slice(0, 10)
    const { data, error: errorRuta } = await supabase.rpc('guardar_meta', {
      p_id: null,
      p_area: 'finanzas',
      p_deseo: `Ahorrar ${formatoRD(cantidad)} para ${meta.para.charAt(0).toLowerCase()}${meta.para.slice(1)}`.slice(0, 200),
      p_resultado: `Apartar ${formatoRD(aporte)} cada semana durante ${semanas} semanas`,
      p_obstaculo: textoObstaculo,
      p_plan: `Si ${textoObstaculo}, entonces ${plan.trim()}`,
      p_fecha: fecha,
    })
    setGuardando(false)
    const nivelRuta = (data as { nivel?: string } | null)?.nivel ?? 'ninguno'
    const nivel = GRAVEDAD[nivelRuta] > GRAVEDAD[nivelMeta] ? nivelRuta : nivelMeta
    if (errorRuta) {
      // La meta quedó guardada; la ruta se puede trazar después desde el Diario
      setFueraDelDiario(nivel)
      return
    }
    onTerminar(true, nivel)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Mi meta de ahorro">
      <article className="bitacora taller meta-ahorro">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Faro de las Mareas</p>
            <h1>Mi meta de ahorro</h1>
          </div>
          {fueraDelDiario === null && (
            <button className="opcion" onClick={() => onTerminar(false, 'ninguno')}>
              Salir
            </button>
          )}
        </header>

        {fueraDelDiario !== null ? (
          <section>
            <p>Tu meta quedó guardada en tu Bitácora.</p>
            <p className="bitacora-nota">
              Ya tienes tres rutas activas en tu Diario. Cuando logres o pauses una, el Diario te sugerirá trazar esta.
            </p>
            <button className="creador-guardar" onClick={() => onTerminar(true, fueraDelDiario)}>
              Encender el faro
            </button>
          </section>
        ) : paso === 0 ? (
          <section>
            <h3>¿Para qué te gustaría ahorrar?</h3>
            <p className="bitacora-nota">Algo que de verdad quieras o necesites. Puede ser pequeño.</p>
            <div className="opciones">
              {IDEAS.map((idea) => (
                <button key={idea} className={para === idea ? 'opcion activa' : 'opcion'} onClick={() => setPara(idea)}>
                  {idea}
                </button>
              ))}
            </div>
            <input value={para} onChange={(e) => setPara(e.target.value)} maxLength={80} placeholder="O escríbelo tú" />
            <div className="red-navegacion">
              <button className="creador-guardar" disabled={para.trim().length < 3} onClick={() => setPaso(1)}>
                Siguiente
              </button>
            </div>
          </section>
        ) : paso === 1 ? (
          <section>
            <h3>¿Cuánto cuesta, más o menos?</h3>
            <label className="meta-monto">
              RD$
              <input
                inputMode="numeric"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej.: 3,000"
                aria-label="Monto en pesos"
              />
            </label>
            <h3>¿En cuántas semanas quieres lograrlo?</h3>
            <div className="opciones">
              {SEMANAS.map((n) => (
                <button key={n} className={semanas === n ? 'opcion activa' : 'opcion'} onClick={() => setSemanas(n)}>
                  {n === 52 ? 'Un año' : `${n} semanas`}
                </button>
              ))}
            </div>
            {montoValido && (
              <p className="meta-aporte">
                Necesitas apartar <strong>{formatoRD(aporte)}</strong> cada semana.
                <span className="bitacora-nota"> Si te parece mucho, dale más semanas o busca una meta más pequeña.</span>
              </p>
            )}
            {monto && !montoValido && <p className="auth-error">Escribe una cantidad entre RD$100 y RD$500,000.</p>}
            <div className="red-navegacion">
              <button className="opcion" onClick={() => setPaso(0)}>
                Atrás
              </button>
              <button className="creador-guardar" disabled={!montoValido} onClick={() => setPaso(2)}>
                Siguiente
              </button>
            </div>
          </section>
        ) : (
          <section>
            <h3>¿Qué podría frenar tu ahorro?</h3>
            <div className="opciones">
              {OBSTACULOS.map((o) => (
                <button
                  key={o.id}
                  className={obstaculo === o.id ? 'opcion activa' : 'opcion'}
                  onClick={() => {
                    setObstaculo(o.id)
                    setPlan(o.plan)
                  }}
                >
                  {o.texto.charAt(0).toUpperCase() + o.texto.slice(1)}
                </button>
              ))}
            </div>
            {obstaculo && (
              <div className="nueva-ruta-plan">
                <p>
                  <strong>Si</strong> {textoObstaculo}, <strong>entonces</strong>
                </p>
                <textarea value={plan} onChange={(e) => setPlan(e.target.value)} maxLength={300} rows={2} />
              </div>
            )}
            {error && <p className="auth-error">{error}</p>}
            <div className="red-navegacion">
              <button className="opcion" onClick={() => setPaso(1)}>
                Atrás
              </button>
              <button
                className="creador-guardar"
                disabled={!obstaculo || plan.trim().length < 3 || guardando}
                onClick={() => void guardar()}
              >
                {guardando ? 'Guardando…' : 'Guardar mi meta y encender el faro'}
              </button>
            </div>
          </section>
        )}
      </article>
    </div>
  )
}
