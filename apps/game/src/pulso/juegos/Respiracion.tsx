import { useEffect, useState } from 'react'

// Respiración guiada 4-6: inhalar en 4 tiempos y soltar el aire en 6.
// Se usa en la Cascada de la Calma y, cuando quiera, desde la Bitácora.
const INHALAR = 4
const EXHALAR = 6

interface Props {
  ciclos?: number
  onTerminar: () => void
}

export function Respiracion({ ciclos = 4, onTerminar }: Props) {
  const [empezado, setEmpezado] = useState(false)
  const [ciclo, setCiclo] = useState(0)
  const [fase, setFase] = useState<'inhala' | 'exhala'>('inhala')
  const [cuenta, setCuenta] = useState(INHALAR)
  const terminado = ciclo >= ciclos

  useEffect(() => {
    if (!empezado || terminado) return
    const t = window.setTimeout(() => {
      if (cuenta > 1) {
        setCuenta((c) => c - 1)
      } else if (fase === 'inhala') {
        setFase('exhala')
        setCuenta(EXHALAR)
      } else {
        setFase('inhala')
        setCuenta(INHALAR)
        setCiclo((c) => c + 1)
      }
    }, 1000)
    return () => window.clearTimeout(t)
  }, [empezado, terminado, cuenta, fase])

  if (!empezado) {
    return (
      <div className="respiracion">
        <p className="juego-instruccion">
          Busca una postura cómoda, con la espalda recta. Vas a inhalar por la nariz mientras el círculo crece ({INHALAR} tiempos) y a
          soltar el aire despacio por la boca mientras se encoge ({EXHALAR} tiempos). Son {ciclos} respiraciones.
        </p>
        <button className="creador-guardar" onClick={() => setEmpezado(true)}>
          Empezar
        </button>
      </div>
    )
  }

  if (terminado) {
    return (
      <div className="respiracion">
        <p className="juego-instruccion">Listo. Fíjate cómo está tu cuerpo ahora: los hombros, la mandíbula, el pecho.</p>
        <button className="creador-guardar" onClick={onTerminar}>
          Continuar
        </button>
      </div>
    )
  }

  return (
    <div className="respiracion">
      <p className="juego-marcador">
        Respiración {ciclo + 1} de {ciclos}
      </p>
      <div className="respiracion-zona">
        <div
          className={'respiracion-circulo ' + fase}
          style={{ transitionDuration: `${fase === 'inhala' ? INHALAR : EXHALAR}s` }}
        />
        <div className="respiracion-texto">
          <strong>{fase === 'inhala' ? 'Inhala' : 'Suelta el aire'}</strong>
          <span>{cuenta}</span>
        </div>
      </div>
    </div>
  )
}
