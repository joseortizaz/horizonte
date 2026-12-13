import { useState } from 'react'
import { guardarCarta } from './manana'

// Faro del Mañana: el joven escribe una carta a su yo de dentro de un año.
// Queda sellada y se abre en el juego cuando se cumple la fecha.
const PREGUNTAS = [
  '¿Qué está pasando hoy en tu vida?',
  '¿Qué esperas haber logrado dentro de un año?',
  '¿Qué te gustaría recordarte cuando las cosas se pongan difíciles?',
  '¿De qué estás orgulloso u orgullosa hoy?',
]

interface Props {
  // guardada = true si se guardó (entonces se enciende el faro); nivel = riesgo del texto
  onTerminar: (guardada: boolean, nivel: string) => void
}

export function CartaFuturo({ onTerminar }: Props) {
  const [carta, setCarta] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const abrir = new Date()
  abrir.setFullYear(abrir.getFullYear() + 1)
  const fecha = abrir.toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' })

  async function guardar() {
    setGuardando(true)
    setError('')
    const nivel = await guardarCarta(carta.trim())
    setGuardando(false)
    if (nivel === null) {
      setError('No pudimos guardar tu carta. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(true, nivel)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Carta a mi yo futuro">
      <article className="bitacora taller carta-futuro">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Faro del Mañana</p>
            <h1>Carta a mi yo futuro</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(false, 'ninguno')}>
            Salir
          </button>
        </header>
        <p className="bitacora-nota">
          Esta carta irá en una botella sellada. Nadie más la leerá: se abrirá para ti el <strong>{fecha}</strong>, cuando entres
          al juego. Si quieres, responde algunas de estas preguntas:
        </p>
        <ul className="manana-pistas">
          {PREGUNTAS.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <textarea
          className="manana-texto carta-papel"
          value={carta}
          onChange={(e) => setCarta(e.target.value)}
          maxLength={1500}
          rows={10}
          placeholder="Querido yo del futuro:"
        />
        <p className="bitacora-nota">{carta.length} / 1500 · mínimo 20 caracteres</p>
        {error && <p className="auth-error">{error}</p>}
        <button className="creador-guardar" disabled={carta.trim().length < 20 || guardando} onClick={() => void guardar()}>
          {guardando ? 'Sellando…' : 'Sellar la botella y encender el faro'}
        </button>
      </article>
    </div>
  )
}
