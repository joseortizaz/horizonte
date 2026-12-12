import { useEffect, useState } from 'react'
import { HABITOS, cargarPulso } from './pulso'
import type { Pulso } from './pulso'
import { Respiracion } from './juegos/Respiracion'

// Página de la Bitácora con los hábitos elegidos en el Faro del Pulso,
// y la respiración 4-6 a mano para cuando haga falta.
export function MiPulso() {
  const [pulso, setPulso] = useState<Pulso | null>(null)
  const [respirando, setRespirando] = useState(false)

  useEffect(() => {
    void cargarPulso().then(setPulso)
  }, [])

  if (!pulso || pulso.habitos.length === 0) return null
  return (
    <section className="bitacora-pagina mi-pulso">
      <h2>Mi pulso</h2>
      <p className="bitacora-nota">Los hábitos que sembraste en el Bosque del Pulso:</p>
      <ul className="mi-pulso-habitos">
        {pulso.habitos.map((id) => (
          <li key={id}>{HABITOS.find((h) => h.id === id)?.texto ?? id}</li>
        ))}
      </ul>
      {respirando ? (
        <Respiracion ciclos={3} onTerminar={() => setRespirando(false)} />
      ) : (
        <button className="opcion" onClick={() => setRespirando(true)}>
          Respirar un momento (4-6)
        </button>
      )}
      <p className="bitacora-nota">Empieza pequeño. Si un día no lo logras, no pasa nada: lo que cuenta es volver a intentarlo.</p>
    </section>
  )
}
