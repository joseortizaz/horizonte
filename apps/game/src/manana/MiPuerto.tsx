import { useEffect, useState } from 'react'
import { RECURSOS, cargarCarta, cargarPuerto, fechaLarga, nombreAreaMeta } from './manana'
import type { Carta, Puerto } from './manana'

// Página de la Bitácora con lo que se construyó en el Puerto del Mañana
// y la carta al yo futuro (sellada hasta su fecha).
export function MiPuerto({ onVerProyecto }: { onVerProyecto: () => void }) {
  const [puerto, setPuerto] = useState<Puerto | null>(null)
  const [carta, setCarta] = useState<Carta | null>(null)

  useEffect(() => {
    void cargarPuerto().then(setPuerto)
    void cargarCarta().then(setCarta)
  }, [])

  if (!puerto) return null
  return (
    <section className="bitacora-pagina mi-puerto">
      <h2>Mi barco hacia el mañana</h2>
      {puerto.vision && (
        <>
          <p>
            <strong>En 5 años:</strong> {puerto.vision.cinco}
          </p>
          <p>
            <strong>En 10 años:</strong> {puerto.vision.diez}
          </p>
        </>
      )}
      {puerto.metas.length > 0 && (
        <ul>
          {puerto.metas.map((m) => (
            <li key={m.area}>
              <strong>{nombreAreaMeta(m.area)}:</strong> {m.meta}
            </li>
          ))}
        </ul>
      )}
      {puerto.plan_b && (
        <p>
          <strong>Mi plan B:</strong> {puerto.plan_b}
        </p>
      )}
      {puerto.recursos.length > 0 && (
        <p>
          <strong>Mi brújula:</strong> {puerto.recursos.map((id) => RECURSOS.find((r) => r.id === id)?.nombre ?? id).join(', ')}.
        </p>
      )}
      {carta && (
        <div className="carta-sellada">
          {carta.carta ? (
            <>
              <h3>Mi carta del {fechaLarga(carta.carta_fecha)}</h3>
              <blockquote className="carta-papel carta-leida">{carta.carta}</blockquote>
            </>
          ) : (
            <p>
              <span aria-hidden="true">🍾 </span>Tu carta está sellada en una botella. Se abrirá el <strong>{fechaLarga(carta.carta_abrir)}</strong>.
            </p>
          )}
        </div>
      )}
      <button className="opcion" onClick={onVerProyecto}>
        Ver mi Proyecto de Vida completo
      </button>
    </section>
  )
}
