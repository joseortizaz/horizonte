import { useState } from 'react'
import type { ComponentType } from 'react'
import { MUELLES, guardarMuelle } from './manana'
import type { Muelle } from './manana'
import { JuegoMetas, JuegoOportunidades, JuegoVientos, JuegoVision } from './muelles'
import type { PropsMuelle } from './muelles'

// Reto de un muelle del Puerto del Mañana: el juego, y al terminar se guarda.
const JUEGOS: Record<Muelle, ComponentType<PropsMuelle>> = {
  vision: JuegoVision,
  metas: JuegoMetas,
  vientos: JuegoVientos,
  oportunidades: JuegoOportunidades,
}

interface Props {
  muelle: Muelle
  // nivel = riesgo de los textos, o null si salió sin terminar
  onTerminar: (muelle: Muelle, nivel: string | null) => void
}

export function RetoMuelle({ muelle, onTerminar }: Props) {
  const Juego = JUEGOS[muelle]
  const info = MUELLES[muelle]
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [pendiente, setPendiente] = useState<Record<string, unknown> | null>(null)

  async function guardar(datos: Record<string, unknown>) {
    setPendiente(datos)
    setGuardando(true)
    setError('')
    const nivel = await guardarMuelle(muelle, datos)
    setGuardando(false)
    if (nivel === null) {
      setError('No pudimos guardar tu pieza. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(muelle, nivel)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label={info.titulo}>
      <article className="bitacora taller manana-reto">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">
              {info.nombre} · {info.persona}
            </p>
            <h1>{info.titulo}</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(muelle, null)}>
            Salir
          </button>
        </header>
        {pendiente ? (
          <section>
            {error ? (
              <>
                <p className="auth-error">{error}</p>
                <button className="creador-guardar" disabled={guardando} onClick={() => void guardar(pendiente)}>
                  Reintentar
                </button>
              </>
            ) : (
              <p>Guardando…</p>
            )}
          </section>
        ) : (
          <Juego onFin={(datos) => void guardar(datos)} />
        )}
      </article>
    </div>
  )
}
