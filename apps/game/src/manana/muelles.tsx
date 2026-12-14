import { useState } from 'react'
import { AREAS_METAS, NECESIDADES, PISTAS_VISION, RECURSOS, VIENTOS, nombreRecurso } from './manana'

// Los cuatro muelles del Puerto del Mañana. Cada uno termina con los datos que se guardan.
export interface PropsMuelle {
  onFin: (datos: Record<string, unknown>) => void
}

// ---------------- Muelle de la Visión: el catalejo ----------------
const MAX_VISION = 2000 // igual que en guardar_muelle_manana

export function JuegoVision({ onFin }: PropsMuelle) {
  const [paso, setPaso] = useState(0)
  const [cinco, setCinco] = useState('')
  const [diez, setDiez] = useState('')
  const texto = paso === 0 ? cinco : diez
  const fijar = paso === 0 ? setCinco : setDiez
  return (
    <section>
      <div className={`catalejo catalejo-${paso === 0 ? 'cinco' : 'diez'}`} aria-hidden="true">
        <span>{paso === 0 ? '5 años' : '10 años'}</span>
      </div>
      <h3>{paso === 0 ? 'Mira por el catalejo: ¿cómo te ves dentro de cinco años?' : 'Ajusta el catalejo un poco más lejos: ¿y dentro de diez años?'}</h3>
      <p className="bitacora-nota">Escríbelo como si ya estuviera pasando: "Vivo en…, trabajo en…". Algunas pistas:</p>
      <ul className="manana-pistas">
        {PISTAS_VISION.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <textarea
        className="manana-texto"
        value={texto}
        onChange={(e) => fijar(e.target.value)}
        maxLength={MAX_VISION}
        rows={9}
        placeholder={paso === 0 ? 'Dentro de cinco años…' : 'Dentro de diez años…'}
      />
      <p className="bitacora-nota">
        {texto.length} / {MAX_VISION}
      </p>
      <div className="red-navegacion">
        {paso === 1 && (
          <button className="opcion" onClick={() => setPaso(0)}>
            Atrás
          </button>
        )}
        {paso === 0 ? (
          <button className="creador-guardar" disabled={cinco.trim().length < 3} onClick={() => setPaso(1)}>
            Siguiente
          </button>
        ) : (
          <button className="creador-guardar" disabled={diez.trim().length < 3} onClick={() => onFin({ cinco: cinco.trim(), diez: diez.trim() })}>
            Coser mi vela
          </button>
        )}
      </div>
    </section>
  )
}

// ---------------- Muelle de las Metas: tabla por tabla ----------------
export function JuegoMetas({ onFin }: PropsMuelle) {
  const [areas, setAreas] = useState<string[]>([])
  const [metas, setMetas] = useState<Record<string, string>>({})
  const [escribiendo, setEscribiendo] = useState(false)

  const alternar = (id: string) =>
    setAreas((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))

  if (!escribiendo) {
    return (
      <section>
        <h3>Elige al menos tres áreas de tu vida para tu casco</h3>
        <p className="bitacora-nota">Un barco con tablas de un solo lado se ladea. Llevas {areas.length} (mínimo 3).</p>
        <div className="opciones">
          {AREAS_METAS.map((a) => (
            <button key={a.id} className={areas.includes(a.id) ? 'opcion activa' : 'opcion'} onClick={() => alternar(a.id)}>
              {a.nombre}
            </button>
          ))}
        </div>
        <div className="casco-vista" aria-hidden="true">
          {AREAS_METAS.map((a) => (
            <span key={a.id} className={areas.includes(a.id) ? 'tabla puesta' : 'tabla'} />
          ))}
        </div>
        <button className="creador-guardar" disabled={areas.length < 3} onClick={() => setEscribiendo(true)}>
          Siguiente
        </button>
      </section>
    )
  }

  const listas = areas.filter((a) => (metas[a] ?? '').trim().length >= 3).length
  return (
    <section>
      <h3>Ahora escribe una meta para cada área</h3>
      <p className="bitacora-nota">Una buena meta es clara y dice para cuándo: "Aprobar matemáticas este año", mejor que "estudiar más".</p>
      {areas.map((id) => {
        const area = AREAS_METAS.find((a) => a.id === id)!
        return (
          <label key={id} className="manana-meta">
            <strong>{area.nombre}</strong>
            <input
              value={metas[id] ?? ''}
              maxLength={120}
              placeholder={`Ej.: ${area.ejemplo}`}
              onChange={(e) => setMetas((m) => ({ ...m, [id]: e.target.value }))}
            />
          </label>
        )
      })}
      <div className="red-navegacion">
        <button className="opcion" onClick={() => setEscribiendo(false)}>
          Atrás
        </button>
        <button
          className="creador-guardar"
          disabled={listas < areas.length}
          onClick={() => onFin({ metas: areas.map((area) => ({ area, meta: metas[area].trim() })) })}
        >
          Clavar mis tablas
        </button>
      </div>
    </section>
  )
}

// ---------------- Muelle de los Vientos: si cambia el viento ----------------
const MAX_PLAN_B = 800 // igual que en guardar_muelle_manana

export function JuegoVientos({ onFin }: PropsMuelle) {
  const [indice, setIndice] = useState(0)
  const [elegida, setElegida] = useState<number | null>(null)
  const [aciertos, setAciertos] = useState(0)
  const [plan, setPlan] = useState('')

  if (indice >= VIENTOS.length) {
    return (
      <section>
        <h3>Ahora tu propio plan B</h3>
        <p className="bitacora-nota">
          Piensa en tu meta más importante. Si algo no sale como esperas, ¿qué otro camino tomarías para llegar al mismo lugar?
        </p>
        <textarea
          className="manana-texto"
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          maxLength={MAX_PLAN_B}
          rows={6}
          placeholder="Si… no sale, entonces yo…"
        />
        <p className="bitacora-nota">
          {plan.length} / {MAX_PLAN_B}
        </p>
        <button className="creador-guardar" disabled={plan.trim().length < 3} onClick={() => onFin({ aciertos, plan_b: plan.trim() })}>
          Montar mi timón
        </button>
      </section>
    )
  }

  const viento = VIENTOS[indice]
  const opcion = elegida === null ? null : viento.opciones[elegida]
  return (
    <section>
      <p className="bitacora-antetitulo">
        Viento {indice + 1} de {VIENTOS.length}
      </p>
      <h3>{viento.situacion}</h3>
      <p className="bitacora-nota">¿Qué harías?</p>
      <div className="opciones opciones-columna">
        {viento.opciones.map((o, i) => (
          <button
            key={o.texto}
            className={elegida === i ? (o.mejor ? 'opcion activa' : 'opcion elegida') : 'opcion'}
            disabled={elegida !== null}
            onClick={() => {
              setElegida(i)
              if (o.mejor) setAciertos((a) => a + 1)
            }}
          >
            {o.texto}
          </button>
        ))}
      </div>
      {opcion && (
        <>
          <p className={opcion.mejor ? 'manana-comentario bien' : 'manana-comentario'}>{opcion.comentario}</p>
          {!opcion.mejor && (
            <p className="bitacora-nota">Gabo diría: {viento.opciones.find((o) => o.mejor)?.texto}</p>
          )}
          <button
            className="creador-guardar"
            onClick={() => {
              setIndice((n) => n + 1)
              setElegida(null)
            }}
          >
            Siguiente
          </button>
        </>
      )}
    </section>
  )
}

// ---------------- Muelle de las Oportunidades: mi brújula ----------------
export function JuegoOportunidades({ onFin }: PropsMuelle) {
  const [indice, setIndice] = useState(0)
  const [elegida, setElegida] = useState<string | null>(null)
  const [guardados, setGuardados] = useState<string[]>([])

  if (indice >= NECESIDADES.length) {
    const alternar = (id: string) =>
      setGuardados((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]))
    return (
      <section>
        <h3>¿Cuáles quieres guardar en tu brújula?</h3>
        <p className="bitacora-nota">Elige los que te pueden servir. Quedarán en tu Bitácora y en tu Proyecto de Vida.</p>
        <div className="manana-recursos">
          {RECURSOS.map((r) => (
            <button key={r.id} className={guardados.includes(r.id) ? 'recurso activo' : 'recurso'} onClick={() => alternar(r.id)} aria-pressed={guardados.includes(r.id)}>
              <strong>{r.nombre}</strong>
              <span>{r.detalle}</span>
            </button>
          ))}
        </div>
        <button className="creador-guardar" disabled={guardados.length === 0} onClick={() => onFin({ recursos: guardados })}>
          Calibrar mi brújula
        </button>
      </section>
    )
  }

  const necesidad = NECESIDADES[indice]
  const acerto = elegida === necesidad.recurso
  return (
    <section>
      <p className="bitacora-antetitulo">
        Necesidad {indice + 1} de {NECESIDADES.length}
      </p>
      <h3>"{necesidad.texto}"</h3>
      <p className="bitacora-nota">¿A dónde acudirías?</p>
      <div className="opciones">
        {RECURSOS.filter((r) => r.id !== 'red' && r.id !== 'universidad').map((r) => (
          <button
            key={r.id}
            className={elegida === r.id ? (acerto ? 'opcion activa' : 'opcion elegida') : 'opcion'}
            disabled={elegida !== null && acerto}
            onClick={() => setElegida(r.id)}
          >
            {r.nombre}
          </button>
        ))}
      </div>
      {elegida && (
        <p className={acerto ? 'manana-comentario bien' : 'manana-comentario'}>
          {acerto
            ? `¡Eso! ${RECURSOS.find((r) => r.id === necesidad.recurso)?.detalle}`
            : `Puede ayudar, pero hay una opción más directa. Prueba otra.`}
        </p>
      )}
      {acerto && (
        <button
          className="creador-guardar"
          onClick={() => {
            setIndice((n) => n + 1)
            setElegida(null)
          }}
        >
          {indice + 1 < NECESIDADES.length ? 'Siguiente' : 'Ver todos los recursos'}
        </button>
      )}
      <p className="bitacora-nota">Y si no sabes a quién acudir, empieza por {nombreRecurso('orientador').toLowerCase()} o por tu red de apoyo.</p>
    </section>
  )
}
