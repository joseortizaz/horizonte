import { useState } from 'react'
import { EMERGENCIAS, RECURSOS } from '../riesgo/recursos'
import { CirculosRed } from './CirculosRed'
import { RED_VACIA, ROLES, SITUACIONES, guardarRed } from './red'
import type { Red } from './red'

// Pantalla del Faro de los Vínculos: el joven marca con quién cuenta en cada situación.
// Por roles, sin nombres. Al guardar se enciende el faro.

interface Props {
  // guardada = true si la red quedó guardada (entonces se enciende el faro)
  onTerminar: (guardada: boolean) => void
}

export function RedApoyo({ onTerminar }: Props) {
  const [paso, setPaso] = useState(0) // 0..3 = situaciones; 4 = resumen
  const [red, setRed] = useState<Red>(RED_VACIA)
  // Situaciones en las que eligió "Todavía no tengo a nadie para esto"
  const [sinNadie, setSinNadie] = useState<Set<string>>(new Set())
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const resumen = paso >= SITUACIONES.length
  const situacion = SITUACIONES[Math.min(paso, SITUACIONES.length - 1)]
  const elegidos = red[situacion.id]
  const puedeSeguir = elegidos.length > 0 || sinNadie.has(situacion.id)

  function alternarRol(rol: string) {
    setRed((r) => {
      const lista = r[situacion.id]
      return { ...r, [situacion.id]: lista.includes(rol) ? lista.filter((x) => x !== rol) : [...lista, rol] }
    })
    setSinNadie((s) => {
      const n = new Set(s)
      n.delete(situacion.id)
      return n
    })
  }

  function marcarSinNadie() {
    setRed((r) => ({ ...r, [situacion.id]: [] }))
    setSinNadie((s) => new Set(s).add(situacion.id))
  }

  async function guardar() {
    setGuardando(true)
    setError('')
    const ok = await guardarRed(red)
    setGuardando(false)
    if (!ok) {
      setError('No pudimos guardar tu red. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(true)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Mi red de apoyo">
      <article className="bitacora taller red-apoyo">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Faro de los Vínculos</p>
            <h1>Mi red de apoyo</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(false)}>
            Salir
          </button>
        </header>

        {!resumen ? (
          <section className="red-paso">
            <p className="bitacora-nota">
              Situación {paso + 1} de {SITUACIONES.length}. Marca quién es esa persona para ti, sin escribir nombres.
              Puedes marcar varias. Solo tú verás esto.
            </p>
            <h2>{situacion.texto}, ¿con quién cuento?</h2>
            <div className="opciones red-roles">
              {ROLES.map((r) => (
                <button key={r.id} className={elegidos.includes(r.id) ? 'opcion activa' : 'opcion'} onClick={() => alternarRol(r.id)}>
                  {r.nombre}
                </button>
              ))}
            </div>
            <button className={sinNadie.has(situacion.id) ? 'opcion activa red-nadie' : 'opcion red-nadie'} onClick={marcarSinNadie}>
              Todavía no tengo a nadie para esto
            </button>
            {sinNadie.has(situacion.id) && (
              <p className="bitacora-nota">
                Está bien. Las redes se construyen poco a poco, y este juego puede ayudarte a pensar en quién podría estar.
              </p>
            )}
            <div className="red-navegacion">
              {paso > 0 && (
                <button className="opcion" onClick={() => setPaso((p) => p - 1)}>
                  Atrás
                </button>
              )}
              <button className="creador-guardar" disabled={!puedeSeguir} onClick={() => setPaso((p) => p + 1)}>
                {paso === SITUACIONES.length - 1 ? 'Ver mi red' : 'Siguiente'}
              </button>
            </div>
          </section>
        ) : (
          <section className="red-resumen">
            <p className="bitacora-nota">
              En el centro, quienes están contigo en casi todo; hacia afuera, quienes te acompañan en algo más puntual. Todos
              cuentan.
            </p>
            <CirculosRed red={red} />
            {red.peligro.length === 0 && (
              <div className="red-ayuda">
                <strong>Nadie debería enfrentar un peligro sin ayuda.</strong>
                <p>
                  Si alguna vez te pasa, puedes acudir a tu orientador u orientadora del centro, o a estos servicios gratuitos:
                </p>
                <ul>
                  {[EMERGENCIAS, ...RECURSOS].map((r) => (
                    <li key={r.nombre}>
                      <a href={r.enlace} target="_blank" rel="noreferrer">
                        {r.nombre}
                      </a>
                      : {r.descripcion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {error && <p className="auth-error">{error}</p>}
            <div className="red-navegacion">
              <button className="opcion" onClick={() => setPaso(SITUACIONES.length - 1)}>
                Cambiar algo
              </button>
              <button className="creador-guardar" disabled={guardando} onClick={() => void guardar()}>
                {guardando ? 'Guardando…' : 'Encender el faro'}
              </button>
            </div>
          </section>
        )}
      </article>
    </div>
  )
}
