import { useEffect, useState } from 'react'
import {
  COLORES_ESCUDO, FORMAS_ESCUDO, LEMAS, SIMBOLOS, cargarCumbre, guardarEscudo, nombreCausa, nombreFortaleza, nombreValor,
} from './cumbre'
import type { Cumbre, Escudo } from './cumbre'
import { EscudoSvg } from './EscudoSvg'

// Faro de la Cumbre: el joven arma su escudo con lo que encontró en los miradores
// (valores, fortaleza principal y causa) y escribe un lema propio.
interface Props {
  // guardado = true si se guardó (entonces se enciende el faro); nivel = riesgo del lema
  onTerminar: (guardado: boolean, nivel: string) => void
}

export function MiEscudo({ onTerminar }: Props) {
  const [cumbre, setCumbre] = useState<Cumbre | null>(null)
  const [escudo, setEscudo] = useState<Escudo>({ forma: 'clasico', color: COLORES_ESCUDO[0], simbolo: 'estrella', lema: '' })
  const [paso, setPaso] = useState(0)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void cargarCumbre().then(setCumbre)
  }, [])

  const cambiar = (c: Partial<Escudo>) => setEscudo((e) => ({ ...e, ...c }))
  const valores = (cumbre?.valores ?? []).map(nombreValor)
  const fortaleza = cumbre?.fortaleza_principal ? nombreFortaleza(cumbre.fortaleza_principal) : null
  const causa = cumbre?.causas[0] ? nombreCausa(cumbre.causas[0]) : null
  const vista = { ...escudo, lema: escudo.lema.trim() || 'Tu lema aquí' }

  async function guardar() {
    setGuardando(true)
    setError('')
    const nivel = await guardarEscudo({ ...escudo, lema: escudo.lema.trim() })
    setGuardando(false)
    if (nivel === null) {
      setError('No pudimos guardar tu escudo. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    onTerminar(true, nivel)
  }

  return (
    <div className="bitacora-fondo" role="dialog" aria-label="Mi escudo">
      <article className="bitacora taller mi-escudo">
        <header className="taller-cabecera">
          <div>
            <p className="bitacora-antetitulo">Faro de la Cumbre</p>
            <h1>Mi escudo</h1>
          </div>
          <button className="opcion" onClick={() => onTerminar(false, 'ninguno')}>
            Salir
          </button>
        </header>
        <div className="escudo-cuerpo">
          <div className="escudo-vista">
            <EscudoSvg escudo={vista} valores={valores} fortaleza={fortaleza} causa={causa} />
          </div>
          <div className="escudo-opciones">
            {paso === 0 ? (
              <>
                <p className="bitacora-nota">Tu escudo ya tiene lo que encontraste en los miradores. Ahora dale tu estilo.</p>
                <h3>Forma</h3>
                <div className="opciones">
                  {FORMAS_ESCUDO.map((f) => (
                    <button key={f.id} className={escudo.forma === f.id ? 'opcion activa' : 'opcion'} onClick={() => cambiar({ forma: f.id })}>
                      {f.nombre}
                    </button>
                  ))}
                </div>
                <h3>Color</h3>
                <div className="muestras">
                  {COLORES_ESCUDO.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      className={escudo.color === c ? 'muestra activa' : 'muestra'}
                      style={{ background: c }}
                      aria-label={`Color ${i + 1}`}
                      aria-pressed={escudo.color === c}
                      onClick={() => cambiar({ color: c })}
                    />
                  ))}
                </div>
                <h3>Símbolo</h3>
                <div className="opciones">
                  {SIMBOLOS.map((s) => (
                    <button key={s.id} className={escudo.simbolo === s.id ? 'opcion activa' : 'opcion'} onClick={() => cambiar({ simbolo: s.id })}>
                      {s.nombre}
                    </button>
                  ))}
                </div>
                <button className="creador-guardar" onClick={() => setPaso(1)}>
                  Siguiente
                </button>
              </>
            ) : (
              <>
                <h3>Tu lema</h3>
                <p className="bitacora-nota">Una frase corta que te recuerde quién eres y hacia dónde vas. Puedes inspirarte en estas o escribir la tuya.</p>
                <div className="opciones">
                  {LEMAS.map((l) => (
                    <button key={l} className={escudo.lema === l ? 'opcion activa' : 'opcion'} onClick={() => cambiar({ lema: l })}>
                      {l}
                    </button>
                  ))}
                </div>
                <input value={escudo.lema} onChange={(e) => cambiar({ lema: e.target.value })} maxLength={60} placeholder="Escribe tu lema" />
                {error && <p className="auth-error">{error}</p>}
                <div className="red-navegacion">
                  <button className="opcion" onClick={() => setPaso(0)}>
                    Atrás
                  </button>
                  <button
                    className="creador-guardar"
                    disabled={escudo.lema.trim().length < 3 || guardando}
                    onClick={() => void guardar()}
                  >
                    {guardando ? 'Guardando…' : 'Guardar mi escudo y encender el faro'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
