import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { construirBitacora, NOMBRES_INSIGNIAS } from '../bitacora/contenido'
import type { LeerVariable } from '../bitacora/contenido'
import { TIPOS, cargarTalleres, principales } from '../oficios/mapa'
import type { ResultadoTaller } from '../oficios/mapa'
import { cargarRed, circulos, nombreRol } from '../vinculos/red'
import type { Red } from '../vinculos/red'
import { HABITOS, cargarPulso } from '../pulso/pulso'
import type { Pulso } from '../pulso/pulso'
import { aporteSemanal, cargarMercado, formatoRD } from '../mercado/mercado'
import type { Mercado } from '../mercado/mercado'
import { cargarCumbre, nombreFortaleza, nombreValor, textoAccion } from '../cumbre/cumbre'
import type { Cumbre } from '../cumbre/cumbre'
import { EscudoSvg } from '../cumbre/EscudoSvg'
import { nombreCausa } from '../cumbre/cumbre'
import { RECURSOS, cargarPuerto, fechaLarga, nombreAreaMeta } from './manana'
import type { Puerto } from './manana'

// Mi Proyecto de Vida: reúne en una sola página lo que el joven construyó en los
// siete actos. Se imprime o se guarda como PDF desde el navegador.
interface Props {
  userId: string
  nombre: string
  leer: LeerVariable
  onCerrar: () => void
}

interface Datos {
  talleres: ResultadoTaller[] | null
  red: Red | null
  pulso: Pulso | null
  mercado: Mercado | null
  cumbre: Cumbre | null
  puerto: Puerto | null
  insignias: string[]
}

export function MiProyecto({ userId, nombre, leer, onCerrar }: Props) {
  const [secciones] = useState(() => construirBitacora(leer).filter((s) => s.descubierta))
  const [datos, setDatos] = useState<Datos | null>(null)

  useEffect(() => {
    let activo = true
    void Promise.all([
      cargarTalleres(),
      cargarRed(),
      cargarPulso(),
      cargarMercado(),
      cargarCumbre(),
      cargarPuerto(),
      supabase.from('insignias').select('cualidad').eq('profile_id', userId).order('created_at'),
    ]).then(([talleres, red, pulso, mercado, cumbre, puerto, ins]) => {
      if (!activo) return
      const cualidades = [...new Set(((ins.data ?? []) as { cualidad: string }[]).map((i) => i.cualidad))]
      setDatos({ talleres, red, pulso, mercado, cumbre, puerto, insignias: cualidades })
    })
    return () => {
      activo = false
    }
  }, [userId])

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [onCerrar])

  const hoy = new Date().toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' })
  const top = datos?.talleres ? principales(datos.talleres, 2) : []
  const red = datos?.red ? circulos(datos.red) : null
  const cumbre = datos?.cumbre
  const puerto = datos?.puerto
  const meta = datos?.mercado?.meta

  return (
    <div className="bitacora-fondo proyecto-fondo" role="dialog" aria-label="Mi Proyecto de Vida">
      <article className="bitacora mi-proyecto">
        <header className="bitacora-cabecera">
          <div>
            <p className="bitacora-antetitulo">Proyecto de Vida de</p>
            <h1>{nombre}</h1>
            <p className="bitacora-nota">{hoy}</p>
          </div>
          <div className="bitacora-acciones">
            <button className="opcion" onClick={() => window.print()}>
              Imprimir o guardar PDF
            </button>
            <button className="creador-guardar" onClick={onCerrar}>
              Volver
            </button>
          </div>
        </header>

        {!datos ? (
          <p>Reuniendo tu viaje…</p>
        ) : (
          <>
            {puerto?.vision && (
              <section className="proyecto-bloque proyecto-vision">
                <h2>Hacia dónde voy</h2>
                <div className="proyecto-columnas">
                  <div>
                    <h3>Dentro de 5 años</h3>
                    <p>{puerto.vision.cinco}</p>
                  </div>
                  <div>
                    <h3>Dentro de 10 años</h3>
                    <p>{puerto.vision.diez}</p>
                  </div>
                </div>
              </section>
            )}

            <section className="proyecto-bloque">
              <h2>Quién soy</h2>
              {secciones.map((s) => (
                <div key={s.id} className="proyecto-item">
                  <h3>{s.titulo}</h3>
                  {s.parrafos.filter(Boolean).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {s.etiquetas && s.etiquetas.length > 0 && <p className="proyecto-etiquetas">{s.etiquetas.join(' · ')}</p>}
                </div>
              ))}
              {cumbre && cumbre.valores.length > 0 && (
                <div className="proyecto-item">
                  <h3>Mis valores</h3>
                  <p>{cumbre.valores.map(nombreValor).join(', ')}.</p>
                </div>
              )}
              {cumbre && cumbre.fortalezas.length > 0 && (
                <div className="proyecto-item">
                  <h3>Mis fortalezas</h3>
                  <p>{cumbre.fortalezas.map(nombreFortaleza).join(', ')}.</p>
                </div>
              )}
              {top.length > 0 && (
                <div className="proyecto-item">
                  <h3>Lo que más disfruté hacer</h3>
                  {top.map((t) => {
                    const tipo = TIPOS.find((x) => x.id === t.taller)
                    return tipo ? (
                      <p key={t.taller}>
                        <strong>{tipo.nombre}:</strong> {tipo.oficios.slice(0, 4).join(', ')}…
                      </p>
                    ) : null
                  })}
                </div>
              )}
              {cumbre?.escudo && (
                <div className="proyecto-item proyecto-escudo">
                  <EscudoSvg
                    escudo={cumbre.escudo}
                    valores={cumbre.valores.map(nombreValor)}
                    fortaleza={cumbre.fortaleza_principal ? nombreFortaleza(cumbre.fortaleza_principal) : null}
                    causa={cumbre.causas[0] ? nombreCausa(cumbre.causas[0]) : null}
                    ancho={170}
                  />
                </div>
              )}
            </section>

            {puerto && puerto.metas.length > 0 && (
              <section className="proyecto-bloque">
                <h2>Mis metas</h2>
                <table className="proyecto-tabla">
                  <tbody>
                    {puerto.metas.map((m) => (
                      <tr key={m.area}>
                        <th>{nombreAreaMeta(m.area)}</th>
                        <td>{m.meta}</td>
                      </tr>
                    ))}
                    {meta && (
                      <tr>
                        <th>Ahorro</th>
                        <td>
                          {meta.para}: {formatoRD(meta.monto)} en {meta.semanas} semanas ({formatoRD(aporteSemanal(meta))} por semana)
                        </td>
                      </tr>
                    )}
                    {cumbre?.accion && (
                      <tr>
                        <th>Aporte</th>
                        <td>{textoAccion(cumbre.accion)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </section>
            )}

            {(puerto?.plan_b || (datos.pulso && datos.pulso.habitos.length > 0)) && (
              <section className="proyecto-bloque">
                <h2>Cómo me cuido en el camino</h2>
                {puerto?.plan_b && (
                  <div className="proyecto-item">
                    <h3>Mi plan B</h3>
                    <p>{puerto.plan_b}</p>
                  </div>
                )}
                {datos.pulso && datos.pulso.habitos.length > 0 && (
                  <div className="proyecto-item">
                    <h3>Mis hábitos</h3>
                    <ul>
                      {datos.pulso.habitos.map((id) => (
                        <li key={id}>{HABITOS.find((h) => h.id === id)?.texto ?? id}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {(red || (puerto && puerto.recursos.length > 0)) && (
              <section className="proyecto-bloque">
                <h2>Con quién y con qué cuento</h2>
                {red && red.cercano.length + red.medio.length + red.externo.length > 0 && (
                  <div className="proyecto-item">
                    <h3>Mi red de apoyo</h3>
                    <p>{[...red.cercano, ...red.medio, ...red.externo].map(nombreRol).join(', ')}.</p>
                  </div>
                )}
                {puerto && puerto.recursos.length > 0 && (
                  <div className="proyecto-item">
                    <h3>Mi brújula de oportunidades</h3>
                    <ul>
                      {puerto.recursos.map((id) => {
                        const r = RECURSOS.find((x) => x.id === id)
                        return r ? (
                          <li key={id}>
                            <strong>{r.nombre}:</strong> {r.detalle}
                          </li>
                        ) : null
                      })}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {datos.insignias.length > 0 && (
              <section className="proyecto-bloque">
                <h2>Mis insignias</h2>
                <p className="proyecto-etiquetas">{datos.insignias.map((c) => NOMBRES_INSIGNIAS[c] ?? c).join(' · ')}</p>
              </section>
            )}

            {puerto?.carta_abrir && (
              <p className="bitacora-nota">
                Tienes una carta sellada para ti que se abrirá el {fechaLarga(puerto.carta_abrir)}.
              </p>
            )}
            <p className="bitacora-pie">
              Este proyecto es tuyo y puede cambiar contigo. Revísalo de vez en cuando, compártelo con quien tú decidas y conviértelo
              en rutas en tu Diario de Navegación.
            </p>
          </>
        )}
      </article>
    </div>
  )
}
