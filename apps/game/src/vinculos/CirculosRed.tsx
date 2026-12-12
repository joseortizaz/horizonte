import { circulos, nombreCorto } from './red'
import type { Red } from './red'

// Tres círculos, uno dentro de otro: en el centro, quienes están en casi todas
// las situaciones; afuera, quienes aparecen en una sola.
export function CirculosRed({ red }: { red: Red }) {
  const { cercano, medio, externo } = circulos(red)
  const anillos = [
    { roles: cercano, radio: 62, titulo: 'Muy cerca' },
    { roles: medio, radio: 128, titulo: 'Cerca' },
    { roles: externo, radio: 190, titulo: 'Un poco más lejos' },
  ]
  return (
    <svg className="red-circulos" viewBox="-230 -230 460 460" role="img" aria-label="Círculos de mi red de apoyo">
      <circle r="215" fill="#eaf2f8" />
      <circle r="158" fill="#d6eaf8" />
      <circle r="95" fill="#aed6f1" />
      <circle r="30" fill="#e67e22" />
      <text y="6" textAnchor="middle" className="red-circulos-yo">
        Yo
      </text>
      {anillos.map(({ roles, radio, titulo }) => (
        <g key={titulo}>
          {roles.map((rol, i) => {
            // Repartidos alrededor del anillo, empezando arriba
            const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(roles.length, 1) + (radio === 128 ? 0.4 : 0)
            const x = Math.cos(angulo) * radio
            const y = Math.sin(angulo) * radio
            const texto = nombreCorto(rol)
            return (
              <g key={rol} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <rect x={-texto.length * 4 - 8} y="-12" width={texto.length * 8 + 16} height="24" rx="12" className="red-circulos-chip" />
                <text y="5" textAnchor="middle" className="red-circulos-rol">
                  {texto}
                </text>
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}
