import { useEffect, useState } from 'react'
import { IMAGENES, generarAvatarIlustrado } from './ilustrado'
import type { AvatarIlustrado } from './ilustrado'
import {
  ACCESORIOS_ILUSTRADO, AVATAR_INICIAL, COLORES_CABELLO, COLORES_ROPA, COMPANEROS, GENEROS,
  LENTES, MOVILIDAD, PEINADOS_ILUSTRADO, TONOS_PIEL, avatarAleatorio,
} from './tipos'
import type { Apariencia, Avatar, Companero } from './tipos'

function imagenCompanero(id: Companero) {
  return IMAGENES[id]
}

// Vista previa del personaje ilustrado (se recolorea en el navegador)
function useVistaIlustrada(a: Apariencia) {
  const [vista, setVista] = useState<AvatarIlustrado | null>(null)
  const clave = JSON.stringify(a)
  useEffect(() => {
    const ap = JSON.parse(clave) as Apariencia
    let activo = true
    generarAvatarIlustrado(ap)
      .then((v) => activo && setVista(v))
      .catch(() => activo && setVista(null))
    return () => {
      activo = false
    }
  }, [clave])
  return vista
}

interface Props {
  inicial: Avatar | null
  onGuardar: (avatar: Avatar) => Promise<void>
  onCancelar?: () => void
}

function Muestras({ colores, valor, etiqueta, onElegir }: {
  colores: readonly string[]
  valor: string
  etiqueta: string
  onElegir: (color: string) => void
}) {
  return (
    <div className="muestras">
      {colores.map((color, i) => (
        <button
          key={color}
          type="button"
          className={color === valor ? 'muestra activa' : 'muestra'}
          style={{ background: color }}
          aria-label={`${etiqueta} ${i + 1}`}
          aria-pressed={color === valor}
          onClick={() => onElegir(color)}
        />
      ))}
    </div>
  )
}

function Opciones<T extends string>({ opciones, valor, onElegir }: {
  opciones: readonly { id: T; nombre: string }[]
  valor: T
  onElegir: (id: T) => void
}) {
  return (
    <div className="opciones">
      {opciones.map((o) => (
        <button
          key={o.id}
          type="button"
          className={o.id === valor ? 'opcion activa' : 'opcion'}
          aria-pressed={o.id === valor}
          onClick={() => onElegir(o.id)}
        >
          {o.nombre}
        </button>
      ))}
    </div>
  )
}

export function AvatarCreator({ inicial, onGuardar, onCancelar }: Props) {
  // Los personajes antiguos (dibujo simple o "Cuerpo 1") se abren ya en el estilo ilustrado
  const [avatar, setAvatar] = useState<Avatar>(() =>
    inicial
      ? {
          ...inicial,
          apariencia: {
            ...inicial.apariencia,
            estilo: 'ilustrado',
            genero: inicial.apariencia.genero ?? 'varon',
            cuerpo: 'b',
            lentes: inicial.apariencia.lentes || inicial.apariencia.accesorio === 'lentes',
            accesorio: inicial.apariencia.accesorio === 'lentes' ? 'ninguno' : inicial.apariencia.accesorio,
          },
        }
      : AVATAR_INICIAL
  )
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const a = avatar.apariencia
  const vistaIlustrada = useVistaIlustrada(a)

  function cambiar<K extends keyof Apariencia>(campo: K, valor: Apariencia[K]) {
    setAvatar((actual) => ({ ...actual, apariencia: { ...actual.apariencia, [campo]: valor } }))
  }

  async function guardar() {
    setGuardando(true)
    setError('')
    try {
      await onGuardar(avatar)
    } catch {
      setError('No pudimos guardar tu personaje. Revisa tu conexión e inténtalo de nuevo.')
      setGuardando(false)
    }
  }

  return (
    <div className="creador">
      <div className="creador-card">
        <h1>Crea tu Navegante</h1>
        <p className="creador-sub">Así te verán en Proyéctate. Puedes cambiarlo cuando quieras.</p>

        <div className="creador-cuerpo">
          <div className="creador-vista">
            <div className="creador-escenario">
              {vistaIlustrada && (
                <img
                  src={vistaIlustrada.url}
                  style={{ height: (vistaIlustrada.alto / vistaIlustrada.altoReferencia) * 210, width: 'auto' }}
                  alt="Vista previa de tu personaje"
                />
              )}
              <img
                className="creador-companero"
                src={imagenCompanero(avatar.companero)}
                width={64}
                height={64}
                alt=""
              />
            </div>
            <button type="button" className="opcion" onClick={() => setAvatar(avatarAleatorio(a.genero, a.movilidad))}>
              Sorpréndeme
            </button>
          </div>

          <div className="creador-opciones">
            <h3>Género</h3>
            <Opciones opciones={GENEROS} valor={a.genero} onElegir={(id) => cambiar('genero', id)} />

            <h3>Tono de piel</h3>
            <Muestras colores={TONOS_PIEL} valor={a.piel} etiqueta="Tono de piel" onElegir={(c) => cambiar('piel', c)} />

            <h3>Peinado</h3>
            <Opciones opciones={PEINADOS_ILUSTRADO} valor={a.peinado} onElegir={(id) => cambiar('peinado', id)} />

            <h3>Color de cabello</h3>
            <Muestras colores={COLORES_CABELLO} valor={a.cabello} etiqueta="Color de cabello" onElegir={(c) => cambiar('cabello', c)} />

            <h3>Color de la sudadera</h3>
            <Muestras colores={COLORES_ROPA} valor={a.ropa} etiqueta="Color de ropa" onElegir={(c) => cambiar('ropa', c)} />

            <h3>Lentes</h3>
            <Opciones
              opciones={LENTES}
              valor={a.lentes ? 'si' : 'no'}
              onElegir={(id) => cambiar('lentes', id === 'si')}
            />

            <h3>Accesorio</h3>
            <Opciones
              opciones={ACCESORIOS_ILUSTRADO}
              valor={a.accesorio === 'lentes' ? 'ninguno' : a.accesorio}
              onElegir={(id) => cambiar('accesorio', id)}
            />

            <h3>Movilidad</h3>
            <Opciones opciones={MOVILIDAD} valor={a.movilidad} onElegir={(id) => cambiar('movilidad', id)} />
          </div>
        </div>

        <h2>Elige tu compañero de viaje</h2>
        <div className="companeros">
          {COMPANEROS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={c.id === avatar.companero ? 'companero activo' : 'companero'}
              aria-pressed={c.id === avatar.companero}
              onClick={() => setAvatar((actual) => ({ ...actual, companero: c.id }))}
            >
              <img src={imagenCompanero(c.id)} width={56} height={56} style={{ objectFit: 'contain' }} alt="" />
              <strong>{c.nombre}</strong>
              <span>{c.descripcion}</span>
            </button>
          ))}
        </div>

        {error && <p className="auth-error">{error}</p>}

        <div className="creador-acciones">
          {onCancelar && (
            <button type="button" className="opcion" onClick={onCancelar}>
              Cancelar
            </button>
          )}
          <button type="button" className="creador-guardar" onClick={guardar} disabled={guardando}>
            {guardando ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Comenzar la aventura'}
          </button>
        </div>
      </div>
    </div>
  )
}
