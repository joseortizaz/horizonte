import { fechaLarga } from './manana'
import type { Carta } from './manana'

// Cuando se cumple el año, la botella llega a la orilla y el joven lee su carta.
export function CartaAbierta({ carta, onCerrar }: { carta: Carta; onCerrar: () => void }) {
  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Tu carta ha llegado">
      <article className="bitacora taller carta-futuro">
        <p className="bitacora-antetitulo">Una botella llegó a la orilla</p>
        <h1>Tu carta del {fechaLarga(carta.carta_fecha)}</h1>
        <p className="bitacora-nota">Hace un año, en el Puerto del Mañana, te escribiste esto:</p>
        <blockquote className="carta-papel carta-leida">{carta.carta}</blockquote>
        <p className="bitacora-nota">
          ¿Qué ha cambiado? ¿Qué sigue igual? Puedes revisar tu Proyecto de Vida en la Bitácora y ajustar tus rutas en el Diario.
          Cambiar el rumbo también es avanzar.
        </p>
        <button className="creador-guardar" onClick={onCerrar}>
          Guardar la carta en mi Bitácora
        </button>
      </article>
    </div>
  )
}
