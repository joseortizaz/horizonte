import { useEffect, useState } from 'react'

// Ceremonia final: los siete faros se encienden uno tras otro y aparecen
// los guías de cada región para despedir al joven.
const FAROS = [
  { region: 'Isla de las Raíces', guia: 'Marea', imagen: 'marea.png', cualidad: 'Autoconocimiento' },
  { region: 'Archipiélago de los Oficios', guia: 'Brisa', imagen: 'brisa.webp', cualidad: 'Curiosidad' },
  { region: 'Ciudad de los Vínculos', guia: 'Celeste', imagen: 'persona-celeste.webp', cualidad: 'Empatía' },
  { region: 'Bosque del Pulso', guia: 'Yaya', imagen: 'guardian-yaya.webp', cualidad: 'Autocuidado' },
  { region: 'Mercado de las Mareas', guia: 'Doña Perla', imagen: 'mercader-perla.webp', cualidad: 'Prudencia' },
  { region: 'Cumbre del Sentido', guia: 'Sol', imagen: 'montana-sol.webp', cualidad: 'Propósito' },
  { region: 'Puerto del Mañana', guia: 'Capitana Aurora', imagen: 'puerto-aurora.webp', cualidad: 'Visión de futuro' },
]

interface Props {
  nombre: string
  onVerProyecto: () => void
  onCerrar: () => void
}

export function Ceremonia({ nombre, onVerProyecto, onCerrar }: Props) {
  const [encendidos, setEncendidos] = useState(0)
  const terminado = encendidos >= FAROS.length

  useEffect(() => {
    if (terminado) return
    const t = window.setTimeout(() => setEncendidos((n) => n + 1), encendidos === 0 ? 900 : 1100)
    return () => window.clearTimeout(t)
  }, [encendidos, terminado])

  return (
    <div className="ceremonia" role="dialog" aria-label="Ceremonia de los siete faros">
      <div className="ceremonia-cielo" aria-hidden="true" />
      <h1>{terminado ? '¡Los siete faros brillan!' : 'Mira hacia atrás…'}</h1>
      <ol className="ceremonia-faros">
        {FAROS.map((f, i) => (
          <li key={f.region} className={i < encendidos ? 'encendido' : ''}>
            <div className="ceremonia-faro" aria-hidden="true">
              <span className="ceremonia-luz" />
            </div>
            <img src={`/personajes/${f.imagen}`} alt="" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
            <strong>{f.guia}</strong>
            <small>{f.region}</small>
            <em>{f.cualidad}</em>
          </li>
        ))}
      </ol>
      {terminado && (
        <div className="ceremonia-final">
          <p>
            {nombre}, cada faro es algo que descubriste de ti: de dónde vienes, lo que te apasiona, a quién tienes, cómo te cuidas,
            cómo manejas tu dinero, qué te da sentido y hacia dónde vas.
          </p>
          <p>Tu barco está listo. El viaje de verdad empieza ahora.</p>
          <div className="red-navegacion">
            <button className="opcion" onClick={onCerrar}>
              Seguir en el puerto
            </button>
            <button className="creador-guardar" onClick={onVerProyecto}>
              Ver mi Proyecto de Vida
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
