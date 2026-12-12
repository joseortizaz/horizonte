import { useState } from 'react'
import type { ComponentType } from 'react'
import { FACILIDAD, TEMAS, guardarReto } from './pulso'
import type { TemaReto } from './pulso'
import { RutinaNoche } from './juegos/RutinaNoche'
import { Notificaciones } from './juegos/Notificaciones'
import { Respiracion } from './juegos/Respiracion'

// Reto de una estación del Bosque del Pulso. Al terminar, el joven dice
// qué tan fácil le resulta eso en su día a día (sirve para sugerirle un hábito).

export interface PropsReto {
  onFin: (detalle: Record<string, unknown>) => void
}

function Calma({ onFin }: PropsReto) {
  return <Respiracion onTerminar={() => onFin({ ciclos: 4 })} />
}

const RETOS: Record<TemaReto, { titulo: string; pregunta: string; Juego: ComponentType<PropsReto> }> = {
  sueno: { titulo: 'Mi rutina de la noche', pregunta: '¿Qué tan fácil te resulta dormir bien en tu día a día?', Juego: RutinaNoche },
  calma: { titulo: 'Respirar para calmarse', pregunta: '¿Qué tan fácil te resulta calmarte cuando algo te estresa?', Juego: Calma },
  pantallas: {
    titulo: 'Lo que hago con mis notificaciones',
    pregunta: '¿Qué tan fácil te resulta ponerle límites al celular?',
    Juego: Notificaciones,
  },
}

interface Props {
  tema: TemaReto
  // facilidad = 1 a 3, o null si salió sin terminar
  onTerminar: (tema: TemaReto, facilidad: number | null) => void
}

export function RetoPulso({ tema, onTerminar }: Props) {
  const { titulo, pregunta, Juego } = RETOS[tema]
  const [detalle, setDetalle] = useState<Record<string, unknown> | null>(null)
  const [facilidad, setFacilidad] = useState<number | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function guardar() {
    if (!detalle || facilidad === null) return
    setGuardando(true)
    setError('')
    const ok = await guardarReto(tema, facilidad, detalle)
    setGuardando(false)
    if (!ok) {
      setError('No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(tema, facilidad)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label={titulo}>
      <article className="bitacora taller">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">
              {TEMAS[tema].lugar} · {TEMAS[tema].guardian}
            </p>
            <h1>{titulo}</h1>
          </div>
          {!detalle && (
            <button className="opcion" onClick={() => onTerminar(tema, null)}>
              Salir
            </button>
          )}
        </header>

        {!detalle ? (
          <Juego onFin={setDetalle} />
        ) : (
          <section className="taller-reflexion">
            <h2>Y en tu vida real...</h2>
            <p className="bitacora-nota">No hay respuestas correctas. Es solo para ti, y sirve para sugerirte un hábito al final del bosque.</p>
            <h3>{pregunta}</h3>
            <div className="opciones taller-escala">
              {FACILIDAD.map((t, i) => (
                <button key={t} className={facilidad === i + 1 ? 'opcion activa' : 'opcion'} onClick={() => setFacilidad(i + 1)}>
                  {t}
                </button>
              ))}
            </div>
            {error && <p className="auth-error">{error}</p>}
            <button className="creador-guardar" disabled={facilidad === null || guardando} onClick={() => void guardar()}>
              {guardando ? 'Guardando…' : 'Continuar'}
            </button>
          </section>
        )}
      </article>
    </div>
  )
}
