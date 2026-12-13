import { useEffect, useState } from 'react'
import { cargarCumbre, nombreCausa, nombreFortaleza, nombreValor, textoAccion } from './cumbre'
import type { Cumbre } from './cumbre'
import { EscudoSvg } from './EscudoSvg'

// Página de la Bitácora con el escudo personal de la Cumbre del Sentido.
export function MiCumbre() {
  const [cumbre, setCumbre] = useState<Cumbre | null>(null)

  useEffect(() => {
    void cargarCumbre().then(setCumbre)
  }, [])

  if (!cumbre || (!cumbre.escudo && cumbre.valores.length === 0)) return null
  const accion = textoAccion(cumbre.accion)
  return (
    <section className="bitacora-pagina mi-cumbre">
      <h2>Mi escudo</h2>
      {cumbre.escudo && (
        <EscudoSvg
          escudo={cumbre.escudo}
          valores={cumbre.valores.map(nombreValor)}
          fortaleza={cumbre.fortaleza_principal ? nombreFortaleza(cumbre.fortaleza_principal) : null}
          causa={cumbre.causas[0] ? nombreCausa(cumbre.causas[0]) : null}
          ancho={220}
        />
      )}
      {cumbre.valores.length > 0 && (
        <p>
          <strong>Mis valores:</strong> {cumbre.valores.map(nombreValor).join(', ')}.
        </p>
      )}
      {cumbre.fortalezas.length > 0 && (
        <p>
          <strong>Mis fortalezas:</strong> {cumbre.fortalezas.map(nombreFortaleza).join(', ')}.
        </p>
      )}
      {accion && (
        <p>
          <strong>Mi acción para aportar:</strong> {accion}.
        </p>
      )}
      <p className="bitacora-nota">Cuando tengas que decidir algo importante, mira tu escudo: ahí está tu brújula.</p>
    </section>
  )
}
