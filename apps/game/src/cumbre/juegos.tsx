import { useState } from 'react'
import { CAUSAS, FORTALEZAS, VALORES } from './cumbre'

// Los cuatro retos de los miradores. Cada uno termina con los datos que se guardan
// y lo que el personaje dice después (nombre de un valor, fortaleza, causa o un número).
export interface FinReto {
  datos: Record<string, unknown>
  paraHistoria: string | number
}
export interface PropsJuego {
  onFin: (fin: FinReto) => void
}

// ---------------- Mirador de los Valores ----------------
// Elige cinco valores y luego ordénalos tocándolos del más importante al menos.
export function JuegoValores({ onFin }: PropsJuego) {
  const [elegidos, setElegidos] = useState<string[]>([])
  const [orden, setOrden] = useState<string[] | null>(null)

  const alternar = (id: string) =>
    setElegidos((e) => (e.includes(id) ? e.filter((x) => x !== id) : e.length >= 5 ? e : [...e, id]))

  if (orden === null) {
    return (
      <section>
        <h3>Elige los cinco valores que más te representan</h3>
        <p className="bitacora-nota">No hay respuestas correctas. Llevas {elegidos.length} de 5.</p>
        <div className="opciones">
          {VALORES.map((v) => (
            <button
              key={v.id}
              className={elegidos.includes(v.id) ? 'opcion activa' : 'opcion'}
              disabled={!elegidos.includes(v.id) && elegidos.length >= 5}
              onClick={() => alternar(v.id)}
            >
              {v.nombre}
            </button>
          ))}
        </div>
        <button className="creador-guardar" disabled={elegidos.length < 5} onClick={() => setOrden([])}>
          Siguiente
        </button>
      </section>
    )
  }

  const pendientes = elegidos.filter((id) => !orden.includes(id))
  return (
    <section>
      <h3>Ahora ordénalos: toca primero el que más te importa</h3>
      <ol className="cumbre-orden">
        {orden.map((id) => (
          <li key={id}>{VALORES.find((v) => v.id === id)?.nombre}</li>
        ))}
      </ol>
      <div className="opciones">
        {pendientes.map((id) => (
          <button key={id} className="opcion" onClick={() => setOrden([...orden, id])}>
            {VALORES.find((v) => v.id === id)?.nombre}
          </button>
        ))}
      </div>
      <div className="red-navegacion">
        <button className="opcion" onClick={() => setOrden(orden.length ? orden.slice(0, -1) : null)}>
          Atrás
        </button>
        <button
          className="creador-guardar"
          disabled={pendientes.length > 0}
          onClick={() => onFin({ datos: { valores: orden }, paraHistoria: VALORES.find((v) => v.id === orden[0])?.con ?? '' })}
        >
          Listo
        </button>
      </div>
    </section>
  )
}

// ---------------- Mirador de las Fortalezas ----------------
const HISTORIAS = [
  {
    texto: 'A Ana le salió mal la receta de su abuela tres veces. La intentó una cuarta... y le quedó buenísima.',
    opciones: ['perseverancia', 'humor', 'liderazgo'],
    correcta: 'perseverancia',
  },
  {
    texto: 'En el trabajo en grupo nadie se ponía de acuerdo. Luis propuso repartir las tareas y animó a todo el mundo.',
    opciones: ['paciencia', 'liderazgo', 'gratitud'],
    correcta: 'liderazgo',
  },
  {
    texto: 'El partido se puso tenso y empezaron los gritos. Marta hizo un chiste y todo el equipo se relajó.',
    opciones: ['autocontrol', 'curiosidad', 'humor'],
    correcta: 'humor',
  },
]
const nombreF = (id: string) => FORTALEZAS.find((f) => f.id === id)?.nombre ?? id

export function JuegoFortalezas({ onFin }: PropsJuego) {
  const [i, setI] = useState(0)
  const [respuesta, setRespuesta] = useState<string | null>(null)
  const [aciertos, setAciertos] = useState(0)
  const [mias, setMias] = useState<string[]>([])
  const [principal, setPrincipal] = useState<string | null>(null)
  const enHistorias = i < HISTORIAS.length

  if (enHistorias) {
    const h = HISTORIAS[i]
    return (
      <section>
        <p className="bitacora-antetitulo">Historia {i + 1} de {HISTORIAS.length}</p>
        <p className="cumbre-historia">{h.texto}</p>
        <h3>¿Qué fortaleza mostró?</h3>
        <div className="opciones">
          {h.opciones.map((o) => (
            <button
              key={o}
              className={respuesta === o ? (o === h.correcta ? 'opcion activa' : 'opcion') : 'opcion'}
              disabled={respuesta !== null}
              onClick={() => {
                setRespuesta(o)
                if (o === h.correcta) setAciertos((a) => a + 1)
              }}
            >
              {nombreF(o)}
            </button>
          ))}
        </div>
        {respuesta && (
          <>
            <p className={respuesta === h.correcta ? 'mareas-respuesta buena' : 'mareas-respuesta'}>
              {respuesta === h.correcta ? '¡Eso! ' : 'Casi. '}
              Aquí se ve {FORTALEZAS.find((f) => f.id === h.correcta)?.con}.
            </p>
            <button
              className="creador-guardar"
              onClick={() => {
                setRespuesta(null)
                setI(i + 1)
              }}
            >
              Seguir
            </button>
          </>
        )}
      </section>
    )
  }

  if (mias.length < 3 || principal === null) {
    const eligiendoPrincipal = mias.length === 3
    return (
      <section>
        <h3>{eligiendoPrincipal ? '¿Cuál de las tres te representa más?' : 'Ahora tú: elige tres fortalezas tuyas'}</h3>
        <p className="bitacora-nota">
          {eligiendoPrincipal
            ? 'Esa la va a pintar Tito en la roca.'
            : 'Piensa en lo que te dicen tus amistades o tu familia cuando te quieren decir algo bueno.'}
        </p>
        <div className="opciones">
          {(eligiendoPrincipal ? FORTALEZAS.filter((f) => mias.includes(f.id)) : FORTALEZAS).map((f) => (
            <button
              key={f.id}
              className={(eligiendoPrincipal ? principal === f.id : mias.includes(f.id)) ? 'opcion activa' : 'opcion'}
              onClick={() =>
                eligiendoPrincipal
                  ? setPrincipal(f.id)
                  : setMias((m) => (m.includes(f.id) ? m.filter((x) => x !== f.id) : [...m, f.id]))
              }
            >
              {f.nombre}
            </button>
          ))}
        </div>
        {eligiendoPrincipal && (
          <div className="red-navegacion">
            <button className="opcion" onClick={() => setMias(mias.slice(0, 2))}>
              Cambiar mis tres
            </button>
          </div>
        )}
      </section>
    )
  }

  return (
    <section>
      <h3>Tus fortalezas</h3>
      <ul className="cumbre-lista">
        {mias.map((id) => (
          <li key={id} className={id === principal ? 'principal' : undefined}>
            {nombreF(id)}
          </li>
        ))}
      </ul>
      <div className="red-navegacion">
        <button className="opcion" onClick={() => setPrincipal(null)}>
          Cambiar
        </button>
        <button
          className="creador-guardar"
          onClick={() =>
            onFin({
              datos: { fortalezas: mias, principal, aciertos },
              paraHistoria: FORTALEZAS.find((f) => f.id === principal)?.con ?? '',
            })
          }
        >
          Listo
        </button>
      </div>
    </section>
  )
}

// ---------------- Mirador del Aporte ----------------
export function JuegoAporte({ onFin }: PropsJuego) {
  const [causas, setCausas] = useState<string[]>([])
  const [paso, setPaso] = useState(0)
  const [accion, setAccion] = useState<number | null>(null)
  const principal = CAUSAS.find((c) => c.id === causas[0])

  if (paso === 0) {
    return (
      <section>
        <h3>¿Qué causas te mueven? Elige una o dos</h3>
        <p className="bitacora-nota">La primera que elijas será la principal.</p>
        <div className="opciones">
          {CAUSAS.map((c) => (
            <button
              key={c.id}
              className={causas.includes(c.id) ? 'opcion activa' : 'opcion'}
              disabled={!causas.includes(c.id) && causas.length >= 2}
              onClick={() => setCausas((l) => (l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id]))}
            >
              {causas[0] === c.id ? '★ ' : ''}
              {c.nombre}
            </button>
          ))}
        </div>
        <button className="creador-guardar" disabled={causas.length === 0} onClick={() => setPaso(1)}>
          Siguiente
        </button>
      </section>
    )
  }

  return (
    <section>
      <h3>Una acción pequeña para este mes: {principal?.nombre.toLowerCase()}</h3>
      <div className="opciones mareas-opciones">
        {principal?.acciones.map((a, n) => (
          <button key={a} className={accion === n ? 'opcion activa' : 'opcion'} onClick={() => setAccion(n)}>
            {a}
          </button>
        ))}
      </div>
      <div className="red-navegacion">
        <button className="opcion" onClick={() => setPaso(0)}>
          Atrás
        </button>
        <button
          className="creador-guardar"
          disabled={accion === null}
          onClick={() =>
            onFin({ datos: { causas, accion: `${causas[0]}-${(accion ?? 0) + 1}` }, paraHistoria: principal?.nombre ?? '' })
          }
        >
          Listo
        </button>
      </div>
    </section>
  )
}

// ---------------- Mirador de la Tormenta ----------------
const TORMENTAS = [
  {
    texto: 'Sacaste una mala nota en el examen de matemática.',
    opciones: [
      { texto: '«No sirvo para esto.»', buena: false, porque: 'Una nota habla de un examen, no de lo que vales ni de lo que puedes aprender.' },
      { texto: '«Fue un mal examen. Voy a ver en qué fallé y pedir ayuda.»', buena: true, porque: 'Así se convierte una caída en un paso: mirar qué pasó y buscar apoyo.' },
      { texto: '«Ya no estudio más, total no sirve.»', buena: false, porque: 'Rendirse parece un alivio, pero cierra la puerta a mejorar.' },
    ],
  },
  {
    texto: 'No te escogieron para el equipo que tanto querías.',
    opciones: [
      { texto: '«Pregunto qué puedo mejorar y sigo entrenando.»', buena: true, porque: 'Un "no" de hoy puede ser un "sí" de mañana si sigues trabajando.' },
      { texto: '«Nadie me quiere.»', buena: false, porque: 'Que no te escojan para un equipo no dice nada de cuánto te quiere la gente.' },
      { texto: '«Me burlo de los que quedaron.»', buena: false, porque: 'La rabia es normal, pero atacar a otros no te acerca a lo que querías.' },
    ],
  },
  {
    texto: 'Tu proyecto de la feria científica no funcionó el día de la presentación.',
    opciones: [
      { texto: '«Qué vergüenza. Nunca más presento nada.»', buena: false, porque: 'La vergüenza pasa. Lo que aprendiste se queda contigo.' },
      { texto: '«Le echo la culpa a mi compañero.»', buena: false, porque: 'Buscar culpables no arregla el proyecto ni ayuda al equipo.' },
      { texto: '«Explico qué salió mal y lo que aprendí del error.»', buena: true, porque: 'Los científicos de verdad aprenden más de lo que falla que de lo que sale bien.' },
    ],
  },
  {
    texto: 'En tu casa están pasando por un momento difícil y sientes mucho peso encima.',
    opciones: [
      { texto: '«Me lo guardo todo para no molestar.»', buena: false, porque: 'Cargar solo con todo cansa mucho. Contarlo no es molestar.' },
      { texto: '«Me alejo de todo el mundo.»', buena: false, porque: 'Alejarse puede parecer más fácil, pero en los momentos duros la compañía ayuda.' },
      { texto: '«Hablo con alguien de confianza y hago lo que sí está en mis manos.»', buena: true, porque: 'No puedes arreglarlo todo, pero puedes pedir apoyo y cuidar lo que depende de ti.' },
    ],
  },
]

export function JuegoTormenta({ onFin }: PropsJuego) {
  const [i, setI] = useState(0)
  const [elegida, setElegida] = useState<number | null>(null)
  const [buenas, setBuenas] = useState(0)
  const t = TORMENTAS[i]
  const o = elegida === null ? null : t.opciones[elegida]

  return (
    <section>
      <p className="bitacora-antetitulo">Tormenta {i + 1} de {TORMENTAS.length}</p>
      <p className="cumbre-historia">{t.texto}</p>
      <h3>¿Qué te dices después?</h3>
      <div className="opciones mareas-opciones">
        {t.opciones.map((op, n) => (
          <button
            key={op.texto}
            className={elegida === n ? 'opcion activa' : 'opcion'}
            disabled={elegida !== null}
            onClick={() => {
              setElegida(n)
              if (op.buena) setBuenas((b) => b + 1)
            }}
          >
            {op.texto}
          </button>
        ))}
      </div>
      {o && (
        <>
          <p className={o.buena ? 'mareas-respuesta buena' : 'mareas-respuesta'}>{o.porque}</p>
          <button
            className="creador-guardar"
            onClick={() => {
              if (i < TORMENTAS.length - 1) {
                setI(i + 1)
                setElegida(null)
              } else {
                onFin({ datos: { reencuadres: buenas }, paraHistoria: buenas })
              }
            }}
          >
            {i < TORMENTAS.length - 1 ? 'Siguiente tormenta' : 'Terminar'}
          </button>
        </>
      )}
    </section>
  )
}
