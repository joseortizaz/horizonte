import { useState } from 'react'
import type { ComponentType } from 'react'
import { MIRADORES, guardarMirador } from './cumbre'
import type { Mirador } from './cumbre'
import { JuegoAporte, JuegoFortalezas, JuegoTormenta, JuegoValores } from './juegos'
import type { FinReto, PropsJuego } from './juegos'

// Reto de un mirador de la Cumbre del Sentido: el juego, y al terminar se guarda.
const JUEGOS: Record<Mirador, { titulo: string; Juego: ComponentType<PropsJuego> }> = {
  valores: { titulo: 'Las banderas de mis valores', Juego: JuegoValores },
  fortalezas: { titulo: 'El mural de las fortalezas', Juego: JuegoFortalezas },
  aporte: { titulo: 'La huella que quiero dejar', Juego: JuegoAporte },
  tormenta: { titulo: 'Después de la tormenta', Juego: JuegoTormenta },
}

interface Props {
  mirador: Mirador
  // paraHistoria = lo que el personaje comenta, o null si salió sin terminar
  onTerminar: (mirador: Mirador, paraHistoria: string | number | null) => void
}

export function RetoMirador({ mirador, onTerminar }: Props) {
  const { titulo, Juego } = JUEGOS[mirador]
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [pendiente, setPendiente] = useState<FinReto | null>(null)

  async function guardar(fin: FinReto) {
    setPendiente(fin)
    setGuardando(true)
    setError('')
    const ok = await guardarMirador(mirador, fin.datos)
    setGuardando(false)
    if (!ok) {
      setError('No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(mirador, fin.paraHistoria)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label={titulo}>
      <article className="bitacora taller cumbre-reto">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">
              {MIRADORES[mirador].nombre} · {MIRADORES[mirador].persona}
            </p>
            <h1>{titulo}</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(mirador, null)}>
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
          <Juego onFin={(fin) => void guardar(fin)} />
        )}
      </article>
    </div>
  )
}
