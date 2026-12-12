import { useState } from 'react'
import type { PropsReto } from '../RetoPulso'

// Sendero de las Pantallas: qué harías con cada notificación.
// Una opción cuida el bienestar; las otras dos se explican sin regañar.
const ESCENAS = [
  {
    hora: '11:40 p. m.',
    texto: 'El chat del grupo no para: 87 mensajes nuevos.',
    opciones: [
      { texto: 'Leerlos todos ahora para no perderme nada', buena: false, porque: 'Mañana seguirán ahí. Leerlos ahora te quita sueño.' },
      { texto: 'Silenciar el chat y verlo mañana', buena: true, porque: 'Silenciar no es ignorar: es elegir cuándo leer.' },
      { texto: 'Escribir "ya cállense"', buena: false, porque: 'Puede armar un pleito y te quita el sueño.' },
    ],
  },
  {
    hora: '4:30 p. m.',
    texto: 'Llevas una hora viendo videos y la app te ofrece "uno más".',
    opciones: [
      { texto: 'Seguir, total son cortos', buena: false, porque: 'Los videos cortos están diseñados para que pierdas la noción del tiempo.' },
      { texto: 'Borrar todas mis redes hoy mismo', buena: false, porque: 'Los cambios extremos casi nunca duran. Mejor límites realistas.' },
      { texto: 'Ponerle un límite de tiempo a la app', buena: true, porque: 'La mayoría de los celulares permiten poner un límite diario por app.' },
    ],
  },
  {
    hora: '8:15 p. m.',
    texto: 'Alguien escribió un comentario feo en tu foto.',
    opciones: [
      { texto: 'No responder, borrarlo y, si sigue, bloquear y reportar', buena: true, porque: 'No tienes que aguantar ataques. Y si se repite, cuéntaselo a alguien de confianza.' },
      { texto: 'Responder con algo peor', buena: false, porque: 'Así la pelea crece, y suele terminar mal para los dos.' },
      { texto: 'Cerrar mi cuenta para siempre', buena: false, porque: 'Quien ataca no debería quitarte tu espacio. Hay herramientas para protegerte.' },
    ],
  },
  {
    hora: '9:00 p. m.',
    texto: 'Ves fotos de vidas "perfectas" y empiezas a sentirte mal contigo.',
    opciones: [
      { texto: 'Pensar que todo el mundo está mejor que yo', buena: false, porque: 'Las redes muestran los mejores momentos, no la vida completa.' },
      { texto: 'Recordar que es solo una parte y dejar de seguir lo que me hace sentir mal', buena: true, porque: 'Tú decides qué ves. Tu feed también se puede cuidar.' },
      { texto: 'Seguir mirando para motivarme', buena: false, porque: 'Compararse todo el tiempo suele desanimar más que motivar.' },
    ],
  },
  {
    hora: '7:30 p. m.',
    texto: 'Estás cenando con tu familia y vibra el celular.',
    opciones: [
      { texto: 'Contestar de una vez', buena: false, porque: 'Casi nada es tan urgente que no pueda esperar a que termines de cenar.' },
      { texto: 'Dejarlo boca abajo y verlo después', buena: true, porque: 'Estar presente con quienes tienes al lado también cuida tus vínculos.' },
      { texto: 'Levantarme de la mesa a contestar', buena: false, porque: 'La conversación de la mesa también importa.' },
    ],
  },
]

export function Notificaciones({ onFin }: PropsReto) {
  const [i, setI] = useState(0)
  const [elegida, setElegida] = useState<number | null>(null)
  const [aciertos, setAciertos] = useState(0)
  const escena = ESCENAS[i]

  const elegir = (n: number) => {
    if (elegida !== null) return
    setElegida(n)
    if (escena.opciones[n].buena) setAciertos((a) => a + 1)
  }

  const siguiente = () => {
    if (i === ESCENAS.length - 1) {
      onFin({ aciertos })
      return
    }
    setI((x) => x + 1)
    setElegida(null)
  }

  return (
    <section className="juego">
      <p className="juego-marcador">
        Notificación {i + 1} de {ESCENAS.length}
      </p>
      <div className="notificacion">
        <span className="notificacion-hora">{escena.hora}</span>
        <p>{escena.texto}</p>
      </div>
      <div className="notificacion-opciones">
        {escena.opciones.map((o, n) => {
          const estado = elegida === null ? '' : o.buena ? ' acierto' : n === elegida ? ' fallo' : ' apagada'
          return (
            <button key={o.texto} className={'opcion' + estado} onClick={() => elegir(n)}>
              {o.texto}
            </button>
          )
        })}
      </div>
      {elegida !== null && (
        <>
          <p className="bitacora-nota">
            {escena.opciones[elegida].buena ? '¡Bien! ' : 'Otra forma de verlo: '}
            {escena.opciones[elegida].porque}
            {!escena.opciones[elegida].buena && ` La opción que más te cuida: «${escena.opciones.find((o) => o.buena)!.texto}».`}
          </p>
          <button className="creador-guardar" onClick={siguiente}>
            {i === ESCENAS.length - 1 ? 'Terminar' : 'Siguiente'}
          </button>
        </>
      )}
    </section>
  )
}
