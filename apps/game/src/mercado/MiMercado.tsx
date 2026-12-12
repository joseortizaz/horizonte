import { useEffect, useState } from 'react'
import { aporteSemanal, cargarMercado, formatoRD } from './mercado'
import type { Mercado } from './mercado'

// Página de la Bitácora con la meta de ahorro del Faro de las Mareas
// y el resultado de las Cuatro Mareas.
export function MiMercado() {
  const [mercado, setMercado] = useState<Mercado | null>(null)

  useEffect(() => {
    void cargarMercado().then(setMercado)
  }, [])

  if (!mercado || (!mercado.meta && !mercado.simulacion)) return null
  const { meta, simulacion } = mercado
  return (
    <section className="bitacora-pagina mi-mercado">
      <h2>Mi meta de ahorro</h2>
      {meta && (
        <p>
          Ahorrar <strong>{formatoRD(meta.monto)}</strong> para {meta.para.charAt(0).toLowerCase() + meta.para.slice(1)}:{' '}
          {formatoRD(aporteSemanal(meta))} cada semana durante {meta.semanas} semanas.
        </p>
      )}
      {simulacion && (
        <p className="bitacora-nota">
          En las Cuatro Mareas juntaste {formatoRD(simulacion.ahorro)} de {formatoRD(simulacion.meta)}
          {simulacion.lograda ? ' y llegaste a la meta.' : '.'}
        </p>
      )}
      <p className="bitacora-nota">Págate a ti primero: aparta el ahorro el mismo día que te entra el dinero.</p>
    </section>
  )
}
