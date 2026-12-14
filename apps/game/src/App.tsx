import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { Session } from '@supabase/supabase-js'
import { PhaserGame } from './game/PhaserGame'
import { EventBus } from './game/EventBus'
import { AuthScreen } from './auth/AuthScreen'
import { useSession } from './auth/useSession'
import { AvatarCreator } from './avatar/AvatarCreator'
import { useAvatar } from './avatar/useAvatar'
import { COMPANEROS } from './avatar/tipos'
import type { Avatar } from './avatar/tipos'
import { usePartida } from './partida/usePartida'
import type { Partida, Posicion } from './partida/tipos'
import { Narrativa } from './narrativa/motor'
import type { PasoDialogo } from './narrativa/motor'
import { DialogoPanel } from './narrativa/DialogoPanel'
import { Bitacora } from './bitacora/Bitacora'
import { Diario } from './diario/Diario'
import { NOMBRES_INSIGNIAS } from './bitacora/contenido'
import { supabase } from './lib/supabase'
import { useConsentimiento } from './consentimiento/useConsentimiento'
import { EsperaConsentimiento } from './consentimiento/EsperaConsentimiento'
import { MensajesAcompanamiento } from './riesgo/MensajesAcompanamiento'
import { PantallaApoyo } from './riesgo/PantallaApoyo'
import { Cuestionario } from './evaluacion/Cuestionario'
import { TallerOficio } from './oficios/TallerOficio'
import type { Taller } from './oficios/TallerOficio'
import { RedApoyo } from './vinculos/RedApoyo'
import { RetoPulso } from './pulso/RetoPulso'
import { MiHabito } from './pulso/MiHabito'
import type { TemaReto } from './pulso/pulso'
import { CuatroMareas } from './mercado/CuatroMareas'
import { MetaAhorro } from './mercado/MetaAhorro'
import type { ResultadoSimulacion } from './mercado/mercado'
import { RetoMirador } from './cumbre/RetoMirador'
import { MiEscudo } from './cumbre/MiEscudo'
import type { Mirador } from './cumbre/cumbre'
import { RetoMuelle } from './manana/RetoMuelle'
import { CartaFuturo } from './manana/CartaFuturo'
import { CartaAbierta } from './manana/CartaAbierta'
import { Ceremonia } from './manana/Ceremonia'
import { MiProyecto } from './manana/MiProyecto'
import { cargarCarta } from './manana/manana'
import type { Carta, Muelle } from './manana/manana'
import { cambiarVela } from './game/estado'
import type { EvaluacionPendiente } from './evaluacion/Cuestionario'
import './App.css'

const GUARDADO_POSICION_MS = 15000

// Qué variables de la historia indican que algo de la isla ya quedó resuelto
const RESUELTOS: Record<string, string> = {
  marea: 'conoce_a_marea',
  concha: 'tiene_concha',
  huella: 'tiene_huella',
  semilla: 'tiene_semilla',
  eco: 'eco_resuelto',
  'marea-despedida': 'insignia_autoconocimiento',
  // Acto II
  'llegada-oficios': 'llegada_oficios_vista',
  brisa: 'conoce_a_brisa',
  'brisa-despedida': 'insignia_curiosidad',
  'eco-oficios': 'eco_oficios_resuelto',
  'taller:realista': 'taller_realista',
  'taller:investigador': 'taller_investigador',
  'taller:artistico': 'taller_artistico',
  'taller:social': 'taller_social',
  'taller:emprendedor': 'taller_emprendedor',
  'taller:convencional': 'taller_convencional',
  // Acto III
  'llegada-vinculos': 'llegada_vinculos_vista',
  celeste: 'conoce_a_celeste',
  'celeste-despedida': 'insignia_empatia',
  'eco-vinculos': 'eco_vinculos_resuelto',
  'mediacion:amistad': 'mediacion_amistad',
  'mediacion:familia': 'mediacion_familia',
  'mediacion:pareja': 'mediacion_pareja',
  // Acto IV
  'llegada-pulso': 'llegada_pulso_vista',
  yaya: 'conoce_a_yaya',
  'yaya-despedida': 'insignia_autocuidado',
  'eco-pulso': 'eco_pulso_resuelto',
  'estacion:sueno': 'reto_sueno',
  'estacion:calma': 'reto_calma',
  'estacion:pantallas': 'reto_pantallas',
  'estacion:sustancias': 'reto_sustancias',
  // Acto V
  'llegada-mareas': 'llegada_mareas_vista',
  perla: 'conoce_a_perla',
  'perla-despedida': 'insignia_prudencia',
  'eco-mareas': 'eco_mareas_resuelto',
  'puesto:vitrina': 'puesto_vitrina',
  'puesto:alcancia': 'puesto_alcancia',
  'puesto:suerte': 'puesto_suerte',
  'puesto:cyber': 'puesto_cyber',
  simulacion: 'simulacion_hecha',
  // Acto VI
  'llegada-cumbre': 'llegada_cumbre_vista',
  sol: 'conoce_a_sol',
  'sol-despedida': 'insignia_proposito',
  'eco-cumbre': 'eco_cumbre_resuelto',
  'mirador:valores': 'mirador_valores',
  'mirador:fortalezas': 'mirador_fortalezas',
  'mirador:aporte': 'mirador_aporte',
  'mirador:tormenta': 'mirador_tormenta',
  // Acto VII
  'llegada-manana': 'llegada_manana_vista',
  aurora: 'conoce_a_aurora',
  'aurora-despedida': 'insignia_vision',
  'eco-manana': 'eco_manana_resuelto',
  'muelle:vision': 'pieza_vela',
  'muelle:metas': 'pieza_casco',
  'muelle:vientos': 'pieza_timon',
  'muelle:oportunidades': 'pieza_brujula',
}

// Escena de Phaser de cada región
const ESCENAS: Record<string, string> = {
  raices: 'PuertoScene',
  oficios: 'ArchipielagoScene',
  vinculos: 'CiudadScene',
  pulso: 'BosqueScene',
  mareas: 'MercadoScene',
  cumbre: 'CumbreScene',
  manana: 'MananaScene',
}
const ORIGEN_INSIGNIA: Record<string, string> = {
  raices: 'isla-raices',
  oficios: 'archipielago-oficios',
  vinculos: 'ciudad-vinculos',
  pulso: 'bosque-pulso',
  mareas: 'mercado-mareas',
  cumbre: 'cumbre-sentido',
  manana: 'puerto-manana',
}
// Al volver de visita a una región ya terminada (faro encendido e insignia de su guía)
const VISITA: Record<string, { faro: string; insignia: string }> = {
  raices: { faro: 'el Faro de las Raíces', insignia: 'insignia_autoconocimiento' },
  oficios: { faro: 'el Faro de los Oficios', insignia: 'insignia_curiosidad' },
  vinculos: { faro: 'el Faro de los Vínculos', insignia: 'insignia_empatia' },
  pulso: { faro: 'el Faro del Pulso', insignia: 'insignia_autocuidado' },
  mareas: { faro: 'el Faro de las Mareas', insignia: 'insignia_prudencia' },
  cumbre: { faro: 'el Faro de la Cumbre', insignia: 'insignia_proposito' },
  manana: { faro: 'el Faro del Mañana', insignia: 'insignia_vision' },
}
const RUMBO: Record<string, string> = {
  raices: 'Rumbo a la Isla de las Raíces…',
  oficios: 'Rumbo al Archipiélago de los Oficios…',
  vinculos: 'Rumbo a la Ciudad de los Vínculos…',
  pulso: 'Rumbo al Bosque del Pulso…',
  mareas: 'Rumbo al Mercado de las Mareas…',
  cumbre: 'Rumbo a la Cumbre del Sentido…',
  manana: 'Rumbo al Puerto del Mañana…',
}

export default function App() {
  const { session, cargando } = useSession()

  if (cargando) return <div className="cargando">Cargando…</div>
  if (!session) return <AuthScreen />
  return <Sesion key={session.user.id} session={session} />
}

// Con sesión iniciada: primero el creador de personaje (si no existe), luego el juego
function Sesion({ session }: { session: Session }) {
  const consentimiento = useConsentimiento(session.user.id)
  const {
    avatar,
    cargando: cargandoAvatar,
    error: errorAvatar,
    reintentar: reintentarAvatar,
    guardar: guardarAvatar,
  } = useAvatar(session.user.id)
  const {
    partidaInicial,
    cargando: cargandoPartida,
    error: errorPartida,
    reintentar: reintentarPartida,
    guardar,
    actual,
  } = usePartida(session.user.id)
  const [editando, setEditando] = useState(false)
  // Al volver del editor, el juego arranca con la partida más reciente
  const [partidaJuego, setPartidaJuego] = useState<Partida | null>(null)

  // Sin conexión la primera vez: todavía no hay copia en el dispositivo
  if (errorAvatar || errorPartida || consentimiento.error) {
    return (
      <div className="cargando">
        <div className="sin-conexion">
          <p>No pudimos cargar tu partida. Revisa tu conexión a internet.</p>
          <button
            className="creador-guardar"
            onClick={() => {
              reintentarAvatar()
              reintentarPartida()
              consentimiento.recargar()
            }}
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  if (cargandoAvatar || cargandoPartida || consentimiento.cargando || !partidaInicial) {
    return <div className="cargando">Cargando…</div>
  }

  // Menores de 18: esperar la autorización de su madre, padre o tutor
  if (!consentimiento.puedeJugar && consentimiento.estado) {
    return (
      <EsperaConsentimiento
        userId={session.user.id}
        nombre={(session.user.user_metadata.display_name as string | undefined) ?? 'Navegante'}
        estado={consentimiento.estado}
        onRevisar={consentimiento.recargar}
      />
    )
  }

  const volverAlJuego = () => {
    setPartidaJuego({ ...actual.current })
    setEditando(false)
  }

  if (!avatar || editando) {
    return (
      <AvatarCreator
        inicial={avatar}
        onGuardar={async (nuevo) => {
          await guardarAvatar(nuevo)
          volverAlJuego()
        }}
        onCancelar={avatar ? volverAlJuego : undefined}
      />
    )
  }

  return (
    <Juego
      session={session}
      avatar={avatar}
      partida={partidaJuego ?? partidaInicial}
      actual={actual}
      guardar={guardar}
      onEditarPersonaje={() => setEditando(true)}
    />
  )
}

// Pantalla completa y orientación horizontal (Android; en iPhone se logra instalando la app)
const puedePantallaCompleta =
  typeof document !== 'undefined' && Boolean(document.documentElement.requestFullscreen)

async function alternarPantallaCompleta() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    await document.documentElement.requestFullscreen()
    const orientacion = screen.orientation as ScreenOrientation & {
      lock?: (orientacion: string) => Promise<void>
    }
    await orientacion.lock?.('landscape')
  } catch {
    // Algunos navegadores no permiten bloquear la orientación: no pasa nada
  }
}

function Juego({ session, avatar, partida, actual, guardar, onEditarPersonaje }: {
  session: Session
  avatar: Avatar
  partida: Partida
  actual: RefObject<Partida>
  guardar: (cambios: Partial<Partida>) => Promise<void>
  onEditarPersonaje: () => void
}) {
  const [faros, setFaros] = useState(partida.faros.length)
  const [mensaje, setMensaje] = useState(
    partida.region === 'manana'
      ? 'Recorre los muelles del Puerto del Mañana y construye tu barco.'
      : partida.region === 'cumbre'
      ? 'Sube por el sendero de la Cumbre del Sentido y para en cada mirador.'
      : partida.region === 'mareas'
      ? 'Recorre el Mercado de las Mareas y visita sus puestos.'
      : partida.region === 'pulso'
      ? 'Recorre el Bosque del Pulso y recupera la energía de tu compañero.'
      : partida.region === 'vinculos'
      ? 'Recorre la Ciudad de los Vínculos y escucha a su gente.'
      : partida.region === 'oficios'
      ? 'Navega entre las islitas del Archipiélago de los Oficios.'
      : partida.faros.includes('raices')
        ? 'El Faro de las Raíces ya brilla. La barca de la orilla sur te lleva al Archipiélago de los Oficios.'
        : 'Explora la Isla de las Raíces.'
  )
  const posicionPendiente = useRef<Posicion | null>(null)
  const nombre = (session.user.user_metadata.display_name as string | undefined) ?? 'Navegante'

  // Motor de diálogos: se crea una vez, con las decisiones guardadas en la partida
  const [narrativa] = useState(() => {
    const companero = COMPANEROS.find((c) => c.id === avatar.companero)?.nombre ?? 'Compañero'
    const n = new Narrativa(partida.narrativa, companero)
    n.fijarVariable('faro_encendido', partida.faros.includes('raices'))
    n.fijarVariable('faro_oficios_encendido', partida.faros.includes('oficios'))
    n.fijarVariable('faro_vinculos_encendido', partida.faros.includes('vinculos'))
    n.fijarVariable('faro_pulso_encendido', partida.faros.includes('pulso'))
    n.fijarVariable('faro_mareas_encendido', partida.faros.includes('mareas'))
    n.fijarVariable('faro_cumbre_encendido', partida.faros.includes('cumbre'))
    n.fijarVariable('faro_manana_encendido', partida.faros.includes('manana'))
    return n
  })
  // Lo que ya está resuelto en la isla, para que el juego no lo vuelva a mostrar
  const [resueltos] = useState(() =>
    Object.keys(RESUELTOS).filter((id) => narrativa.leerVariable(RESUELTOS[id]) === true)
  )
  const [insignia, setInsignia] = useState<string | null>(null)
  const [dialogo, setDialogo] = useState<{ paso: PasoDialogo; id: number } | null>(null)
  const dialogoAbierto = useRef(false)
  const contadorPasos = useRef(0)

  const [bitacoraAbierta, setBitacoraAbierta] = useState(false)
  const [seguirEnVertical, setSeguirEnVertical] = useState(false)
  const [diarioAbierto, setDiarioAbierto] = useState(false)
  const [revisionPendiente, setRevisionPendiente] = useState(false)

  const abrirBitacora = () => {
    if (dialogoAbierto.current) return
    EventBus.emit('pausar')
    setBitacoraAbierta(true)
  }

  const cerrarBitacora = useCallback(() => {
    setBitacoraAbierta(false)
    EventBus.emit('reanudar')
  }, [])

  // Cuestionario de evaluación del piloto (voluntario)
  const [evaluacion, setEvaluacion] = useState<EvaluacionPendiente | null>(null)
  const [apoyo, setApoyo] = useState<'moderado' | 'alto' | null>(null)
  const luzTrasApoyo = useRef<string | null>(null) // diálogo que sigue después de la pantalla de apoyo
  const consultaEvaluacion = useRef<Promise<EvaluacionPendiente | null> | null>(null)
  const prologoTrasEvaluacion = useRef(false) // el prólogo espera a que termine el cuestionario inicial
  const ofrecerAlCerrarDialogo = useRef(false) // al terminar el Acto I

  const buscarEvaluacion = useCallback(async () => {
    const { data, error } = await supabase.rpc('evaluacion_pendiente')
    if (error || !data) return null
    const e = data as EvaluacionPendiente
    return e.items?.length ? e : null
  }, [])

  useEffect(() => {
    consultaEvaluacion.current = buscarEvaluacion()
  }, [buscarEvaluacion])

  const abrirEvaluacion = useCallback((e: EvaluacionPendiente) => {
    EventBus.emit('pausar')
    setEvaluacion(e)
  }, [])

  const continuarTrasEvaluacion = useCallback(() => {
    EventBus.emit('reanudar')
    if (prologoTrasEvaluacion.current) {
      prologoTrasEvaluacion.current = false
      EventBus.emit('hablar', 'prologo')
    }
  }, [])

  const cerrarEvaluacion = useCallback(
    (nivel: string) => {
      setEvaluacion(null)
      if (nivel === 'moderado' || nivel === 'alto') {
        setApoyo(nivel) // primero la pantalla de apoyo; el juego sigue al cerrarla
        return
      }
      continuarTrasEvaluacion()
    },
    [continuarTrasEvaluacion]
  )

  const cerrarApoyo = useCallback(() => {
    setApoyo(null)
    if (luzTrasApoyo.current) {
      const nudo = luzTrasApoyo.current
      luzTrasApoyo.current = null
      EventBus.emit('hablar', nudo)
      return
    }
    continuarTrasEvaluacion()
  }, [continuarTrasEvaluacion])

  // Acto II: minijuego del taller (se abre al cerrar la presentación del mentor)
  const [taller, setTaller] = useState<Taller | null>(null)
  const tallerPendiente = useRef<Taller | null>(null)
  const viajarPendiente = useRef<string | null>(null)

  // Acto III: la red de apoyo (se abre al cerrar el diálogo del faro de la ciudad)
  // Acto IV: los retos de las estaciones y el hábito del faro del bosque
  const [reto, setReto] = useState<TemaReto | null>(null)
  const retoPendiente = useRef<TemaReto | null>(null)
  const [habitoAbierto, setHabitoAbierto] = useState(false)
  const habitoPendiente = useRef(false)
  const terminarReto = useCallback(
    (tema: TemaReto, facilidad: number | null) => {
      setReto(null)
      EventBus.emit('reanudar')
      if (facilidad === null) return // salió sin terminar: puede volver a intentarlo
      narrativa.fijarVariable('ultima_facilidad', facilidad)
      EventBus.emit('hablar', `cierre_${tema}`)
    },
    [narrativa]
  )
  const terminarHabito = useCallback(
    (guardado: boolean) => {
      setHabitoAbierto(false)
      EventBus.emit('reanudar')
      if (!guardado) return
      narrativa.fijarVariable('habitos_elegidos', true)
      EventBus.emit('hablar', 'faro_pulso_luz')
    },
    [narrativa]
  )

  // Acto V: la simulación de las Cuatro Mareas y la meta de ahorro del faro
  const [simulacionAbierta, setSimulacionAbierta] = useState(false)
  const simulacionPendiente = useRef(false)
  const [metaAbierta, setMetaAbierta] = useState(false)
  const metaPendiente = useRef(false)
  const terminarSimulacion = useCallback(
    (resultado: ResultadoSimulacion | null) => {
      setSimulacionAbierta(false)
      EventBus.emit('reanudar')
      if (!resultado) return // salió sin terminar: puede volver a intentarlo
      narrativa.fijarVariable('ahorro_simulacion', resultado.ahorro)
      narrativa.fijarVariable('meta_simulacion_lograda', resultado.lograda)
      EventBus.emit('hablar', 'cierre_simulacion')
    },
    [narrativa]
  )
  const terminarMeta = useCallback(
    (guardado: boolean, nivel: string) => {
      setMetaAbierta(false)
      EventBus.emit('reanudar')
      if (!guardado) return
      narrativa.fijarVariable('meta_ahorro_hecha', true)
      if (nivel === 'moderado' || nivel === 'alto') {
        // Primero la pantalla de apoyo; el faro se enciende al cerrarla
        luzTrasApoyo.current = 'faro_mareas_luz'
        setApoyo(nivel)
        return
      }
      EventBus.emit('hablar', 'faro_mareas_luz')
    },
    [narrativa]
  )

  // Acto VI: los retos de los miradores y el escudo del faro de la cumbre
  const [mirador, setMirador] = useState<Mirador | null>(null)
  const miradorPendiente = useRef<Mirador | null>(null)
  const [escudoAbierto, setEscudoAbierto] = useState(false)
  const escudoPendiente = useRef(false)
  const terminarMirador = useCallback(
    (id: Mirador, paraHistoria: string | number | null) => {
      setMirador(null)
      EventBus.emit('reanudar')
      if (paraHistoria === null) return // salió sin terminar: puede volver a intentarlo
      const variable = { valores: 'valor_principal', fortalezas: 'fortaleza_principal', aporte: 'causa_principal', tormenta: 'reencuadres' }[id]
      narrativa.fijarVariable(variable, paraHistoria)
      EventBus.emit('hablar', `cierre_${id}`)
    },
    [narrativa]
  )
  const terminarEscudo = useCallback(
    (guardado: boolean, nivel: string) => {
      setEscudoAbierto(false)
      EventBus.emit('reanudar')
      if (!guardado) return
      narrativa.fijarVariable('escudo_hecho', true)
      if (nivel === 'moderado' || nivel === 'alto') {
        luzTrasApoyo.current = 'faro_cumbre_luz'
        setApoyo(nivel)
        return
      }
      EventBus.emit('hablar', 'faro_cumbre_luz')
    },
    [narrativa]
  )

  // Acto VII: los muelles del puerto, la carta del último faro, la ceremonia y el Proyecto de Vida
  const [muelle, setMuelle] = useState<Muelle | null>(null)
  const muellePendiente = useRef<Muelle | null>(null)
  const [cartaAbierta, setCartaAbierta] = useState(false)
  const cartaPendiente = useRef(false)
  const [ceremoniaAbierta, setCeremoniaAbierta] = useState(false)
  const ceremoniaPendiente = useRef(false)
  const [proyectoAbierto, setProyectoAbierto] = useState(false)
  const [cartaLlegada, setCartaLlegada] = useState<Carta | null>(null)
  const terminarMuelle = useCallback((id: Muelle, nivel: string | null) => {
    setMuelle(null)
    EventBus.emit('reanudar')
    if (nivel === null) return // salió sin terminar: puede volver a intentarlo
    if (nivel === 'moderado' || nivel === 'alto') {
      luzTrasApoyo.current = `cierre_${id}`
      setApoyo(nivel)
      return
    }
    EventBus.emit('hablar', `cierre_${id}`)
  }, [])
  const terminarCarta = useCallback((guardada: boolean, nivel: string) => {
    setCartaAbierta(false)
    EventBus.emit('reanudar')
    if (!guardada) return
    if (nivel === 'moderado' || nivel === 'alto') {
      luzTrasApoyo.current = 'faro_manana_luz'
      setApoyo(nivel)
      return
    }
    EventBus.emit('hablar', 'faro_manana_luz')
  }, [])
  const cerrarCeremonia = useCallback((verProyecto: boolean) => {
    setCeremoniaAbierta(false)
    setMensaje('Fin del viaje. Tu Proyecto de Vida está en la Bitácora y tus rutas, en el Diario. Tu barca, en el embarcadero, te lleva a cualquier isla.')
    EventBus.emit('resolver', 'aurora-despedida')
    if (verProyecto) {
      setProyectoAbierto(true)
      return
    }
    EventBus.emit('reanudar')
  }, [])
  const cerrarProyecto = useCallback(() => {
    setProyectoAbierto(false)
    EventBus.emit('reanudar')
  }, [])
  // Un año después de escribirla, la carta llega a la orilla (una sola vez por dispositivo)
  useEffect(() => {
    void cargarCarta().then((c) => {
      if (!c?.carta) return
      const clave = `horizonte:carta-leida:${c.carta_fecha}`
      try {
        if (localStorage.getItem(clave)) return
      } catch {
        // sin almacenamiento: se muestra igual
      }
      EventBus.emit('pausar')
      setCartaLlegada(c)
    })
  }, [])
  const cerrarCartaLlegada = useCallback(() => {
    if (cartaLlegada) {
      try {
        localStorage.setItem(`horizonte:carta-leida:${cartaLlegada.carta_fecha}`, '1')
      } catch {
        // sin almacenamiento: no pasa nada
      }
    }
    setCartaLlegada(null)
    EventBus.emit('reanudar')
  }, [cartaLlegada])

  const [redAbierta, setRedAbierta] = useState(false)
  const redPendiente = useRef(false)
  const terminarRed = useCallback(
    (guardada: boolean) => {
      setRedAbierta(false)
      EventBus.emit('reanudar')
      if (!guardada) return // puede volver al faro cuando quiera
      narrativa.fijarVariable('red_apoyo_hecha', true)
      EventBus.emit('hablar', 'faro_vinculos_luz')
    },
    [narrativa]
  )

  // La vela diseñada en el taller de colores (para dibujar la barca)
  useEffect(() => {
    void supabase
      .from('oficios_talleres')
      .select('extra')
      .eq('profile_id', session.user.id)
      .eq('taller', 'artistico')
      .maybeSingle()
      .then(({ data }) => {
        const vela = (data?.extra as { vela?: string[] } | null)?.vela
        if (vela) cambiarVela(vela)
      })
  }, [session.user.id])

  const resueltosAhora = useCallback(
    () => Object.keys(RESUELTOS).filter((id) => narrativa.leerVariable(RESUELTOS[id]) === true),
    [narrativa]
  )

  // Viajar a otra región: se guarda la región, se olvida la posición y cambia la escena
  const viajar = useCallback(
    (region: string) => {
      if (!ESCENAS[region] || region === actual.current.region) return
      void guardar({ region, posicion: null, narrativa: narrativa.guardarEstado() }).then(() => {
        EventBus.emit('cambiar-escena', { escena: ESCENAS[region], partida: { ...actual.current }, resueltos: resueltosAhora() })
      })
      setMensaje(RUMBO[region] ?? '')
    },
    [actual, guardar, narrativa, resueltosAhora]
  )

  const terminarTaller = useCallback(
    (id: Taller, disfrute: number | null) => {
      setTaller(null)
      EventBus.emit('reanudar')
      if (disfrute === null) return // salió sin terminar: puede volver a intentarlo
      narrativa.fijarVariable('ultimo_disfrute', disfrute)
      EventBus.emit('hablar', `cierre_${id}`)
    },
    [narrativa]
  )

  const abrirDiario = () => {
    if (dialogoAbierto.current) return
    EventBus.emit('pausar')
    setDiarioAbierto(true)
  }

  const cerrarDiario = useCallback(() => {
    setDiarioAbierto(false)
    EventBus.emit('reanudar')
  }, [])

  // ¿Hay rutas sin revisar esta semana? (para avisar al joven)
  const revisarPendientes = useCallback(async () => {
    const { data } = await supabase.rpc('mi_diario')
    const metas = (data as { metas?: { estado: string; revision_semana: unknown }[] } | null)?.metas ?? []
    const pendiente = metas.some((m) => m.estado === 'activa' && !m.revision_semana)
    setRevisionPendiente(pendiente)
    return pendiente
  }, [])

  useEffect(() => {
    void revisarPendientes().then((pendiente) => {
      if (pendiente) setMensaje('Es hora de revisar tu rumbo: abre tu Diario de Navegación.')
    })
  }, [revisarPendientes])

  const otorgarInsignia = useCallback(
    (cualidad: string) => {
      setInsignia(NOMBRES_INSIGNIAS[cualidad] ?? cualidad)
      window.setTimeout(() => setInsignia(null), 6000)
      void supabase
        .from('insignias')
        .upsert(
          { profile_id: session.user.id, cualidad, nivel: 'bronce', origen: ORIGEN_INSIGNIA[actual.current.region] ?? 'juego' },
          { onConflict: 'profile_id,cualidad,nivel', ignoreDuplicates: true }
        )
        .then(({ error }) => {
          if (error) console.warn('No se pudo guardar la insignia:', error.message)
        })
    },
    [session.user.id, actual]
  )

  // Insignias que otorga el servidor (por ejemplo, Perseverancia en el Diario): solo se muestra el aviso
  const otorgarInsigniaVisible = useCallback((cualidad: string) => {
    setInsignia(NOMBRES_INSIGNIAS[cualidad] ?? cualidad)
    window.setTimeout(() => setInsignia(null), 6000)
  }, [])

  // Reacciona a los eventos que marca el guion (# evento: ...)
  const mostrarPaso = useCallback(
    (paso: PasoDialogo) => {
      for (const evento of paso.eventos) {
        const [tipo, valor] = evento.split(':')
        const recuerdos = Number(narrativa.leerVariable('recuerdos') ?? 0)

        if (tipo === 'mision-marea') {
          setMensaje('Habla con la mujer del bastón, en la orilla.')
        } else if (tipo === 'mision-recuerdos') {
          setMensaje(`Misión: encuentra los tres Recuerdos entre la Bruma (${recuerdos} / 3).`)
        } else if (tipo === 'recoger') {
          EventBus.emit('resolver', valor)
          setMensaje(
            recuerdos >= 3
              ? '¡Tienes los tres Recuerdos! Ve al faro, al noreste de la isla.'
              : `Recuerdos encontrados: ${recuerdos} / 3`
          )
        } else if (tipo === 'ocultar') {
          EventBus.emit('resolver', valor)
        } else if (tipo === 'encender-faro') {
          EventBus.emit('encender-faro')
        } else if (tipo === 'insignia') {
          otorgarInsignia(valor)
        } else if (tipo === 'viajar') {
          viajarPendiente.current = valor
        } else if (tipo === 'minijuego') {
          tallerPendiente.current = valor as Taller
        } else if (tipo === 'taller-completado') {
          EventBus.emit('resolver', `taller:${valor}`)
          const n = Number(narrativa.leerVariable('talleres_visitados') ?? 0)
          setMensaje(n >= 4 ? `Islitas visitadas: ${n} / 6. ¡Ya puedes ir al faro de la roca central!` : `Islitas visitadas: ${n} / 6`)
        } else if (tipo === 'mision-brisa') {
          setMensaje('Habla con la mujer del mapa, en el muelle de la roca central.')
        } else if (tipo === 'mision-talleres') {
          setMensaje('Misión: navega a las islitas y prueba al menos cuatro oficios (0 / 6).')
        } else if (tipo === 'fin-acto-2') {
          setMensaje('Fin del Acto II. Mira tu Mapa de oficios en la Bitácora y traza una ruta en tu Diario.')
        } else if (tipo === 'mision-celeste') {
          setMensaje('Habla con la mujer del bolso de cartas, en la plaza.')
        } else if (tipo === 'mision-vinculos') {
          setMensaje('Misión: escucha a las dos partes de cada conflicto y ayúdalas a conversar (0 / 3).')
        } else if (tipo === 'mediacion-completada') {
          EventBus.emit('resolver', `mediacion:${valor}`)
          const n = Number(narrativa.leerVariable('mediaciones') ?? 0)
          setMensaje(n >= 3 ? 'Conflictos resueltos: 3 / 3. ¡Sube al faro de la colina!' : `Conflictos resueltos: ${n} / 3`)
        } else if (tipo === 'red-apoyo') {
          redPendiente.current = true
        } else if (tipo === 'mision-yaya') {
          setMensaje('Habla con la guardabosques del sombrero, en el embarcadero.')
        } else if (tipo === 'mision-pulso') {
          setMensaje('Misión: pasa por las cuatro estaciones del bosque y recupera la energía de tu compañero (0 / 4).')
        } else if (tipo === 'reto') {
          retoPendiente.current = valor as TemaReto
        } else if (tipo === 'estacion-completada') {
          EventBus.emit('resolver', `estacion:${valor}`)
          const n = Number(narrativa.leerVariable('estaciones') ?? 0)
          setMensaje(n >= 4 ? 'Energía del compañero: 4 / 4. ¡Sube al faro de la roca!' : `Energía del compañero: ${n} / 4`)
        } else if (tipo === 'habitos') {
          habitoPendiente.current = true
        } else if (tipo === 'mision-perla') {
          setMensaje('Habla con la señora del collar de perlas, en el puesto de pescado.')
        } else if (tipo === 'mision-mercado') {
          setMensaje('Misión: visita los cuatro puestos del mercado (0 / 4).')
        } else if (tipo === 'puesto-completado') {
          EventBus.emit('resolver', `puesto:${valor}`)
          const n = Number(narrativa.leerVariable('puestos') ?? 0)
          setMensaje(n >= 4 ? 'Puestos visitados: 4 / 4. ¡Vuelve con Doña Perla!' : `Puestos visitados: ${n} / 4`)
        } else if (tipo === 'simulacion') {
          simulacionPendiente.current = true
        } else if (tipo === 'simulacion-completada') {
          EventBus.emit('resolver', 'simulacion')
          setMensaje('Sube al faro, al final del espigón, y ponte una meta de ahorro.')
        } else if (tipo === 'meta-ahorro') {
          metaPendiente.current = true
        } else if (tipo === 'mision-sol') {
          setMensaje('Habla con la guía de la mochila, en el embarcadero.')
        } else if (tipo === 'mision-cumbre') {
          setMensaje('Misión: sube por el sendero y para en los cuatro miradores (0 / 4).')
        } else if (tipo === 'mirador') {
          miradorPendiente.current = valor as Mirador
        } else if (tipo === 'mirador-completado') {
          EventBus.emit('resolver', `mirador:${valor}`)
          const n = Number(narrativa.leerVariable('miradores') ?? 0)
          setMensaje(n >= 4 ? 'Miradores: 4 / 4. ¡Sube al faro de la cima!' : `Miradores: ${n} / 4`)
        } else if (tipo === 'escudo') {
          escudoPendiente.current = true
        } else if (tipo === 'mision-aurora') {
          setMensaje('Habla con la mujer del casco amarillo, junto al barco del astillero.')
        } else if (tipo === 'mision-manana') {
          setMensaje('Misión: consigue las cuatro piezas de tu barco en los muelles (0 / 4).')
        } else if (tipo === 'muelle') {
          muellePendiente.current = valor as Muelle
        } else if (tipo === 'pieza-completada') {
          EventBus.emit('resolver', `muelle:${valor}`)
          const n = Number(narrativa.leerVariable('piezas') ?? 0)
          setMensaje(n >= 4 ? 'Piezas del barco: 4 / 4. ¡Habla con Aurora y sube al faro del rompeolas!' : `Piezas del barco: ${n} / 4`)
        } else if (tipo === 'carta') {
          cartaPendiente.current = true
        } else if (tipo === 'ceremonia') {
          ceremoniaPendiente.current = true
        } else if (tipo === 'fin-acto-6') {
          setMensaje('Fin del Acto VI. Tu escudo está en la Bitácora.')
        } else if (tipo === 'fin-acto-5') {
          setMensaje('Fin del Acto V. Tu meta de ahorro está en el Diario y en la Bitácora.')
        } else if (tipo === 'fin-acto-4') {
          setMensaje('Fin del Acto IV. Mira tu pulso en la Bitácora y traza tu hábito como ruta en el Diario.')
        } else if (tipo === 'fin-acto-3') {
          setMensaje('Fin del Acto III. Mira tu red de apoyo en la Bitácora y traza una ruta en tu Diario.')
        } else if (tipo === 'fin-acto-1') {
          setMensaje('Fin del Acto I. Traza tus rutas en el Diario o zarpa en la barca de la orilla sur.')
          ofrecerAlCerrarDialogo.current = true
        }
      }
      contadorPasos.current += 1
      setDialogo({ paso, id: contadorPasos.current })
    },
    [narrativa, otorgarInsignia]
  )

  const elegir = useCallback(
    (indice: number) => mostrarPaso(narrativa.elegir(indice)),
    [mostrarPaso, narrativa]
  )

  const cerrarDialogo = useCallback(() => {
    dialogoAbierto.current = false
    setDialogo(null)
    EventBus.emit('dialogo-cerrado')
    void guardar({ narrativa: narrativa.guardarEstado() })
    // Lo que el guion pidió hacer al terminar la conversación
    if (tallerPendiente.current) {
      const id = tallerPendiente.current
      tallerPendiente.current = null
      EventBus.emit('pausar')
      setTaller(id)
    }
    if (retoPendiente.current) {
      const tema = retoPendiente.current
      retoPendiente.current = null
      EventBus.emit('pausar')
      setReto(tema)
    }
    if (miradorPendiente.current) {
      const id = miradorPendiente.current
      miradorPendiente.current = null
      EventBus.emit('pausar')
      setMirador(id)
    }
    if (muellePendiente.current) {
      const id = muellePendiente.current
      muellePendiente.current = null
      EventBus.emit('pausar')
      setMuelle(id)
    }
    if (cartaPendiente.current) {
      cartaPendiente.current = false
      EventBus.emit('pausar')
      setCartaAbierta(true)
    }
    if (ceremoniaPendiente.current) {
      ceremoniaPendiente.current = false
      EventBus.emit('pausar')
      setCeremoniaAbierta(true)
    }
    if (escudoPendiente.current) {
      escudoPendiente.current = false
      EventBus.emit('pausar')
      setEscudoAbierto(true)
    }
    if (simulacionPendiente.current) {
      simulacionPendiente.current = false
      EventBus.emit('pausar')
      setSimulacionAbierta(true)
    }
    if (metaPendiente.current) {
      metaPendiente.current = false
      EventBus.emit('pausar')
      setMetaAbierta(true)
    }
    if (habitoPendiente.current) {
      habitoPendiente.current = false
      EventBus.emit('pausar')
      setHabitoAbierto(true)
    }
    if (redPendiente.current) {
      redPendiente.current = false
      EventBus.emit('pausar')
      setRedAbierta(true)
    }
    if (viajarPendiente.current) {
      const region = viajarPendiente.current
      viajarPendiente.current = null
      viajar(region)
    }
    // Al cerrar el Acto I se ofrece el cuestionario final (cuando la insignia ya quedó guardada)
    if (ofrecerAlCerrarDialogo.current) {
      ofrecerAlCerrarDialogo.current = false
      window.setTimeout(() => {
        void buscarEvaluacion().then((e) => {
          if (e && e.momento === 'fin_acto1' && !dialogoAbierto.current) abrirEvaluacion(e)
        })
      }, 2000)
    }
  }, [guardar, narrativa, buscarEvaluacion, abrirEvaluacion, viajar])

  useEffect(() => {
    // Guarda la última posición conocida, si hay una pendiente
    const guardarPosicion = () => {
      if (!posicionPendiente.current) return
      const posicion = posicionPendiente.current
      posicionPendiente.current = null
      void guardar({ posicion })
    }

    const alMoverse = (posicion: Posicion) => {
      posicionPendiente.current = posicion
    }

    const alHablar = (nudo: string) => {
      if (dialogoAbierto.current) return
      dialogoAbierto.current = true
      EventBus.emit('dialogo-abierto')
      mostrarPaso(narrativa.iniciar(nudo))
    }

    const alEncenderFaro = (id: string) => {
      const encendidos = actual.current.faros
      if (encendidos.includes(id)) return
      setFaros(encendidos.length + 1)
      if (id === 'oficios') {
        narrativa.fijarVariable('faro_oficios_encendido', true)
        setMensaje('¡El Faro de los Oficios brilla! Cuéntaselo a Brisa, en el muelle.')
      } else if (id === 'manana') {
        narrativa.fijarVariable('faro_manana_encendido', true)
        setMensaje('¡Los siete faros brillan! Vuelve con Aurora, junto a tu barco.')
      } else if (id === 'cumbre') {
        narrativa.fijarVariable('faro_cumbre_encendido', true)
        setMensaje('¡El Faro de la Cumbre brilla! Baja a contárselo a Sol, en el embarcadero.')
      } else if (id === 'mareas') {
        narrativa.fijarVariable('faro_mareas_encendido', true)
        setMensaje('¡El Faro de las Mareas brilla! Cuéntaselo a Doña Perla, en su puesto de pescado.')
      } else if (id === 'pulso') {
        narrativa.fijarVariable('faro_pulso_encendido', true)
        setMensaje('¡El Faro del Pulso late! Cuéntaselo a Yaya, en el embarcadero.')
      } else if (id === 'vinculos') {
        narrativa.fijarVariable('faro_vinculos_encendido', true)
        setMensaje('¡El Faro de los Vínculos brilla! Cuéntaselo a Celeste, en la plaza.')
      } else {
        narrativa.fijarVariable('faro_encendido', true)
        setMensaje(
          narrativa.leerVariable('conoce_a_marea')
            ? '¡El Faro de las Raíces brilla! Vuelve con Marea.'
            : '¡El Faro de las Raíces brilla! Busca a Marea, la mujer del bastón, en la orilla.'
        )
      }
      void guardar({ faros: [...encendidos, id], narrativa: narrativa.guardarEstado() })
    }

    // Primera vez en la isla: el prólogo empieza solo (antes, el cuestionario inicial si lo acepta).
    // En otras visitas, si hay un cuestionario pendiente, se ofrece al poco de llegar.
    const alEscenaLista = (region?: string) => {
      // De visita en una región ya terminada: el mensaje no repite la misión
      const visita = region ? VISITA[region] : undefined
      if (visita && actual.current.faros.includes(region!) && narrativa.leerVariable(visita.insignia) === true) {
        setMensaje(
          region === 'manana'
            ? 'Los siete faros brillan. Tu barca, en el embarcadero, te lleva a cualquier isla cuando quieras.'
            : `Ya encendiste ${visita.faro}. Pasea, conversa con su gente o vuelve a tu barca para viajar a otra isla.`
        )
      }
      // Primera llegada al archipiélago: la escena de bienvenida empieza sola
      if (region === 'oficios') {
        if (!narrativa.leerVariable('llegada_oficios_vista')) window.setTimeout(() => alHablar('llegada_oficios'), 600)
        return
      }
      if (region === 'manana') {
        if (!narrativa.leerVariable('llegada_manana_vista')) window.setTimeout(() => alHablar('llegada_manana'), 600)
        return
      }
      if (region === 'cumbre') {
        if (!narrativa.leerVariable('llegada_cumbre_vista')) window.setTimeout(() => alHablar('llegada_cumbre'), 600)
        return
      }
      if (region === 'mareas') {
        if (!narrativa.leerVariable('llegada_mareas_vista')) window.setTimeout(() => alHablar('llegada_mareas'), 600)
        return
      }
      if (region === 'pulso') {
        if (!narrativa.leerVariable('llegada_pulso_vista')) window.setTimeout(() => alHablar('llegada_pulso'), 600)
        return
      }
      if (region === 'vinculos') {
        if (!narrativa.leerVariable('llegada_vinculos_vista')) window.setTimeout(() => alHablar('llegada_vinculos'), 600)
        return
      }
      void (consultaEvaluacion.current ?? Promise.resolve(null)).then((e) => {
        const sinPrologo = !narrativa.leerVariable('prologo_visto')
        if (e && e.momento === 'inicio' && sinPrologo) {
          prologoTrasEvaluacion.current = true
          abrirEvaluacion(e)
        } else if (sinPrologo) {
          alHablar('prologo')
        } else if (e && e.momento !== 'inicio') {
          window.setTimeout(() => {
            if (!dialogoAbierto.current) abrirEvaluacion(e)
          }, 1500)
        }
      })
    }

    const alOcultarse = () => {
      if (document.visibilityState === 'hidden') guardarPosicion()
    }

    EventBus.on('posicion', alMoverse)
    EventBus.on('hablar', alHablar)
    EventBus.on('faro-encendido', alEncenderFaro)
    EventBus.on('escena-lista', alEscenaLista)
    document.addEventListener('visibilitychange', alOcultarse)
    const intervalo = window.setInterval(guardarPosicion, GUARDADO_POSICION_MS)

    return () => {
      guardarPosicion()
      EventBus.off('posicion', alMoverse)
      EventBus.off('hablar', alHablar)
      EventBus.off('faro-encendido', alEncenderFaro)
      EventBus.off('escena-lista', alEscenaLista)
      document.removeEventListener('visibilitychange', alOcultarse)
      window.clearInterval(intervalo)
    }
  }, [actual, guardar, mostrarPaso, narrativa, abrirEvaluacion])

  return (
    <div className="app">
      <header className="hud">
        <strong className="hud-titulo">Proyéctate</strong>
        <span>
          Faros<span className="hud-largo"> encendidos</span>: {faros} / 7
        </span>
        <span className="hud-usuario">
          <span className="hud-nombre">{nombre}</span>
          {puedePantallaCompleta && (
            <button className="solo-tactil" onClick={alternarPantallaCompleta} aria-label="Pantalla completa">
              ⛶
            </button>
          )}
          <button onClick={abrirDiario} className={revisionPendiente ? 'con-aviso' : undefined}>
            Diario
          </button>
          <button onClick={abrirBitacora}>Bitácora</button>
          <button onClick={onEditarPersonaje}>Personaje</button>
          <button onClick={() => supabase.auth.signOut()}>Salir</button>
        </span>
      </header>
      <div className="escenario">
        <PhaserGame avatar={avatar} partida={partida} resueltos={resueltos} />
        {insignia && (
          <div className="insignia-toast" role="status">
            <span className="insignia-medalla">★</span>
            <span>
              <small>Nueva insignia</small>
              <strong>{insignia}</strong>
            </span>
          </div>
        )}
        {dialogo && (
          <DialogoPanel
            key={dialogo.id}
            paso={dialogo.paso}
            onElegir={elegir}
            onCerrar={cerrarDialogo}
          />
        )}
      </div>
      <p className="mensaje">{mensaje}</p>
      <MensajesAcompanamiento />

      {/* En el teléfono en vertical: sugerir girarlo */}
      {!seguirEnVertical && (
        <div className="girar" role="dialog" aria-label="Gira tu teléfono">
          <div className="girar-telefono" aria-hidden="true" />
          <h2>Gira tu teléfono</h2>
          <p>Proyéctate se disfruta mejor en horizontal.</p>
          {puedePantallaCompleta && (
            <button className="creador-guardar" onClick={() => void alternarPantallaCompleta()}>
              Jugar en pantalla completa
            </button>
          )}
          <button className="girar-seguir" onClick={() => setSeguirEnVertical(true)}>
            Seguir en vertical
          </button>
        </div>
      )}

      {diarioAbierto && (
        <Diario
          desbloqueado={faros > 0}
          onCerrar={cerrarDiario}
          onInsignia={otorgarInsigniaVisible}
          onCambio={() => void revisarPendientes()}
        />
      )}

      {taller && <TallerOficio taller={taller} onTerminar={terminarTaller} />}
      {redAbierta && <RedApoyo onTerminar={terminarRed} />}
      {reto && <RetoPulso tema={reto} onTerminar={terminarReto} />}
      {habitoAbierto && <MiHabito onTerminar={terminarHabito} />}
      {simulacionAbierta && <CuatroMareas onTerminar={terminarSimulacion} />}
      {metaAbierta && <MetaAhorro onTerminar={terminarMeta} />}
      {mirador && <RetoMirador mirador={mirador} onTerminar={terminarMirador} />}
      {escudoAbierto && <MiEscudo onTerminar={terminarEscudo} />}
      {muelle && <RetoMuelle muelle={muelle} onTerminar={terminarMuelle} />}
      {cartaAbierta && <CartaFuturo onTerminar={terminarCarta} />}
      {ceremoniaAbierta && (
        <Ceremonia nombre={nombre} onVerProyecto={() => cerrarCeremonia(true)} onCerrar={() => cerrarCeremonia(false)} />
      )}
      {proyectoAbierto && (
        <MiProyecto
          userId={session.user.id}
          nombre={nombre}
          leer={(variable) => narrativa.leerVariable(variable)}
          onCerrar={cerrarProyecto}
        />
      )}
      {cartaLlegada && <CartaAbierta carta={cartaLlegada} onCerrar={cerrarCartaLlegada} />}
      {evaluacion && <Cuestionario evaluacion={evaluacion} onCerrar={cerrarEvaluacion} />}
      {apoyo && <PantallaApoyo nivel={apoyo} onCerrar={cerrarApoyo} />}

      {bitacoraAbierta && (
        <Bitacora
          userId={session.user.id}
          nombre={nombre}
          leer={(variable) => narrativa.leerVariable(variable)}
          faros={faros}
          onCerrar={cerrarBitacora}
        />
      )}
    </div>
  )
}
