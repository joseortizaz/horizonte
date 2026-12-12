import { useEffect, useState } from 'react'
import { HABITOS, TEMAS, cargarPulso, guardarHabitos, temaSugerido } from './pulso'
import type { Tema } from './pulso'

// Pantalla del Faro del Pulso: elegir uno o dos hábitos pequeños.
// Se sugiere el tema que al joven le cuesta más (según lo que dijo tras los retos).
const MAXIMO = 2

interface Props {
  // guardado = true si eligió y se guardó (entonces se enciende el faro)
  onTerminar: (guardado: boolean) => void
}

export function MiHabito({ onTerminar }: Props) {
  const [elegidos, setElegidos] = useState<string[]>([])
  const [sugerido, setSugerido] = useState<Tema | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void cargarPulso().then((p) => setSugerido(p ? temaSugerido(p.retos) : null))
  }, [])

  const alternar = (id: string) =>
    setElegidos((e) => (e.includes(id) ? e.filter((x) => x !== id) : e.length >= MAXIMO ? e : [...e, id]))

  async function guardar() {
    setGuardando(true)
    setError('')
    const ok = await guardarHabitos(elegidos)
    setGuardando(false)
    if (!ok) {
      setError('No pudimos guardar tu hábito. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(true)
  }

  const temas = (Object.keys(TEMAS) as Tema[]).sort((a, b) => (a === sugerido ? -1 : b === sugerido ? 1 : 0))

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Mi hábito">
      <article className="bitacora taller mi-habito">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Faro del Pulso</p>
            <h1>Siembra un hábito</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(false)}>
            Salir
          </button>
        </header>
        <p className="bitacora-nota">
          Elige uno o dos hábitos pequeños que quieras practicar las próximas semanas. Mejor algo que de verdad puedas cumplir
          que muchas cosas a la vez.
        </p>
        {temas.map((tema) => (
          <section key={tema} className="habito-tema">
            <h3>
              {TEMAS[tema].nombre}
              {tema === sugerido && <span className="habito-sugerido">Sugerido para ti</span>}
            </h3>
            <div className="habito-opciones">
              {HABITOS.filter((h) => h.tema === tema).map((h) => (
                <button
                  key={h.id}
                  className={elegidos.includes(h.id) ? 'opcion activa' : 'opcion'}
                  disabled={!elegidos.includes(h.id) && elegidos.length >= MAXIMO}
                  onClick={() => alternar(h.id)}
                >
                  {h.texto}
                </button>
              ))}
            </div>
          </section>
        ))}
        {error && <p className="auth-error">{error}</p>}
        <div className="red-navegacion">
          <button className="creador-guardar" disabled={elegidos.length === 0 || guardando} onClick={() => void guardar()}>
            {guardando ? 'Guardando…' : 'Sembrar y encender el faro'}
          </button>
        </div>
      </article>
    </div>
  )
}
