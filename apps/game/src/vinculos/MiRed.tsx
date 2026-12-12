import { useEffect, useState } from 'react'
import { CirculosRed } from './CirculosRed'
import { SITUACIONES, cargarRed, nombreRol } from './red'
import type { Red } from './red'

// Página de la Bitácora con la red de apoyo (aparece cuando ya se dibujó en el Faro de los Vínculos)
export function MiRed() {
  const [red, setRed] = useState<Red | null>(null)

  useEffect(() => {
    void cargarRed().then(setRed)
  }, [])

  if (!red) return null
  return (
    <section className="bitacora-pagina mi-red">
      <h2>Mi red de apoyo</h2>
      <p className="bitacora-nota">Las personas con las que cuentas, según lo que marcaste en el Faro de los Vínculos.</p>
      <CirculosRed red={red} />
      <dl className="mi-red-lista">
        {SITUACIONES.map((s) => (
          <div key={s.id}>
            <dt>{s.texto}</dt>
            <dd>{red[s.id].length ? red[s.id].map(nombreRol).join(' · ') : 'Todavía no tengo a nadie para esto'}</dd>
          </div>
        ))}
      </dl>
      <p className="bitacora-nota">
        Una red se cuida: un mensaje, un "gracias" o un rato juntos la mantienen viva. Y puede crecer con el tiempo.
      </p>
    </section>
  )
}
