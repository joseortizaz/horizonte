import { useState } from 'react'
import type { PropsReto } from '../RetoPulso'

// Claro del Descanso (sueño): elegir lo que ayuda a dormir bien.
// Se marcan las tarjetas y luego se revisa; cada una explica por qué.
const TARJETAS = [
  { texto: 'Dejar el celular lejos de la cama', ayuda: true, porque: 'Así no te despiertan las notificaciones ni te tienta "una revisadita".' },
  { texto: 'Tomar café o energizante en la tarde', ayuda: false, porque: 'La cafeína puede durar horas en el cuerpo y quitarte el sueño.' },
  { texto: 'Acostarme más o menos a la misma hora', ayuda: true, porque: 'El cuerpo tiene un reloj interno: los horarios parecidos lo ayudan.' },
  { texto: 'Ver "un capítulo más" hasta la madrugada', ayuda: false, porque: 'Las series están hechas para engancharte. El sueño perdido no se recupera del todo.' },
  { texto: 'Apagar las pantallas un rato antes de dormir', ayuda: true, porque: 'La luz y los estímulos de la pantalla le dicen al cerebro que todavía es de día.' },
  { texto: 'Dormir cuatro horas entre semana y doce el sábado', ayuda: false, porque: 'Los cambios bruscos desordenan el reloj del cuerpo, como un jet lag.' },
  { texto: 'Un cuarto oscuro, fresco y sin ruido', ayuda: true, porque: 'Así el cuerpo entiende que es hora de descansar.' },
  { texto: 'Revisar el chat del grupo ya acostado', ayuda: false, porque: 'Lo que lees te activa y te cuesta más dormirte.' },
]

export function RutinaNoche({ onFin }: PropsReto) {
  const [marcadas, setMarcadas] = useState<Set<number>>(new Set())
  const [revisado, setRevisado] = useState(false)

  const alternar = (i: number) => {
    if (revisado) return
    setMarcadas((m) => {
      const n = new Set(m)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })
  }

  const aciertos = TARJETAS.filter((t, i) => t.ayuda === marcadas.has(i)).length

  return (
    <section className="juego">
      <p className="juego-instruccion">
        {revisado
          ? `Acertaste ${aciertos} de ${TARJETAS.length}. Lee por qué:`
          : 'Toca lo que te ayudaría a dormir bien. Cuando termines, revisa tu rutina.'}
      </p>
      <div className="rutina-tarjetas">
        {TARJETAS.map((t, i) => {
          const marcada = marcadas.has(i)
          const estado = !revisado ? '' : t.ayuda === marcada ? ' acierto' : ' fallo'
          return (
            <button key={t.texto} className={'rutina-tarjeta' + (marcada ? ' marcada' : '') + estado} onClick={() => alternar(i)}>
              <strong>{t.texto}</strong>
              {revisado && (
                <span>
                  {t.ayuda ? 'Ayuda. ' : 'No ayuda. '}
                  {t.porque}
                </span>
              )}
            </button>
          )
        })}
      </div>
      {!revisado ? (
        <button className="creador-guardar" disabled={marcadas.size === 0} onClick={() => setRevisado(true)}>
          Revisar mi rutina
        </button>
      ) : (
        <button
          className="creador-guardar"
          onClick={() => onFin({ aciertos, elegidas: [...marcadas].map((i) => TARJETAS[i].texto) })}
        >
          Continuar
        </button>
      )}
    </section>
  )
}
