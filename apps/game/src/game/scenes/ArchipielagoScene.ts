import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { COLOR_MAR } from '../arte/isla'
import { ARTE_ISLAS, IMAGEN_AGUA, IMAGEN_ISLA, IMAGEN_PERSONAJE } from '../arte/archipielago'
import type { ArteIsla } from '../arte/archipielago'
import { BARCA, CUBIERTA, vestirBarca } from '../arte/barcaIlustrada'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto II — Archipiélago de los Oficios
//  El jugador navega en su barca entre seis islitas (una por tipo de interés
//  de Holland, colocadas en hexágono como en su modelo) y una roca central
//  con el muelle de Brisa y el faro.
//  Ilustraciones en game/arte/archipielago.ts.
// ======================================================

export const ARCHIPIELAGO = { ancho: 2190, alto: 1222 }
export const MUNDO_ARCHIPIELAGO = 10 // marca de las posiciones guardadas en esta región

const CENTRO = { x: 1095, y: 611 }
const ALTO_PERSONAJE = 74
const DISTANCIA_ORILLA = 70 // a qué distancia de la orilla se puede hablar con quien vive en la islita
const VELOCIDAD = 300
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 55 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const CASCO = 28 // el casco queda un poco más abajo del centro de la barca
const FARO = { x: 119, y: -118 } // la torre del faro, respecto al centro de la isla central

// Profundidad según la altura en pantalla: lo que está más abajo se dibuja delante
// (así la barca pasa por detrás de los edificios cuando navega al norte de una isla)
const profundidad = (y: number) => 10 + y / 10
const PROF_AGUA = 2
const PROF_ETIQUETA = 300
const PROF_COMPANERO = 310
const PROF_AVISO = 320

export const ISLITAS = [
  { id: 'realista', nombre: 'Astillero', mentor: 'Don Fermín', ropa: '#a04000', angulo: -120, arena: 0xe8c48a },
  { id: 'investigador', nombre: 'Observatorio', mentor: 'Ana Luz', ropa: '#5b2c6f', angulo: -60, arena: 0xdcd6c8 },
  { id: 'artistico', nombre: 'Taller de colores', mentor: 'Kiko', ropa: '#e74c3c', angulo: 0, arena: 0xf5cba7 },
  { id: 'social', nombre: 'Escuela', mentor: 'Doña Altagracia', ropa: '#1e8449', angulo: 60, arena: 0xf2d7a6 },
  { id: 'emprendedor', nombre: 'Mercadito', mentor: 'Yaritza', ropa: '#d68910', angulo: 120, arena: 0xf8d49a },
  { id: 'convencional', nombre: 'Capitanía', mentor: 'Ramón', ropa: '#2e4053', angulo: 180, arena: 0xe5d3b3 },
] as const

function posicionIslita(angulo: number) {
  const a = Phaser.Math.DegToRad(angulo)
  return { x: CENTRO.x + Math.cos(a) * 640, y: CENTRO.y + Math.sin(a) * 380 }
}

// Zona de una isla (donde la barca no entra), en coordenadas del mundo
function zonaIsla(arte: ArteIsla, x: number, y: number) {
  return new Phaser.Geom.Polygon(arte.zona.map(([px, py]) => new Phaser.Math.Vector2(x + px, y + py)))
}

// Distancia de un punto al borde de una zona (0 si está dentro)
function distanciaAZona(zona: Phaser.Geom.Polygon, x: number, y: number) {
  if (zona.contains(x, y)) return 0
  return Phaser.Math.Distance.BetweenPoints({ x, y }, puntoMasCercano(zona, x, y))
}

function puntoMasCercano(zona: Phaser.Geom.Polygon, x: number, y: number) {
  const p = zona.points
  let mejor = { x: p[0].x, y: p[0].y }
  let menor = Infinity
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const t = Phaser.Math.Clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
    const cx = a.x + t * dx
    const cy = a.y + t * dy
    const d = (cx - x) ** 2 + (cy - y) ** 2
    if (d < menor) {
      menor = d
      mejor = { x: cx, y: cy }
    }
  }
  return mejor
}

interface Interactivo {
  id: string
  nudo: string
  x: number
  y: number
  radio: number
  visual: Phaser.GameObjects.Image | Phaser.GameObjects.Text | Phaser.GameObjects.Zone
  activo: boolean
  automatico: boolean
  /** Si existe, se habla con él desde cualquier punto cerca de la orilla de esta zona */
  zona?: Phaser.Geom.Polygon
}

export class ArchipielagoScene extends Phaser.Scene {
  private barca!: Phaser.GameObjects.Image
  private avatarEnBarca!: Phaser.GameObjects.Image
  private companero!: Phaser.GameObjects.Image
  private faro!: Phaser.GameObjects.Image
  private zonas: Phaser.Geom.Polygon[] = []
  private eco: Phaser.GameObjects.Image | null = null
  private indicadorBrisa!: Phaser.GameObjects.Text
  private avisoInteractuar!: Phaser.GameObjects.Text
  private marcasTaller = new Map<string, Phaser.GameObjects.Text>()
  private brillos: Phaser.GameObjects.Image[] = []
  private interactivos: Interactivo[] = []
  private cercanoActual: Interactivo | null = null
  private flechas!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>
  private teclaHablar!: Phaser.Input.Keyboard.Key
  private teclaEspacio!: Phaser.Input.Keyboard.Key
  private destino: Phaser.Math.Vector2 | null = null
  private enDialogo = false
  private ignorarToque = false
  private faroEncendido = false
  private talleres = new Set<string>()
  private resueltos: string[] = []
  private ultimaPosicionAvisada = new Phaser.Math.Vector2()
  private ladoDeRodeo = 1
  private mejorDistancia = Infinity
  private sinAvance = 0
  private ultimoAviso = 0
  private escalaAvatar = 1

  constructor() {
    super('ArchipielagoScene')
  }

  preload() {
    const avatar = this.registry.get('avatar') as Avatar
    const svg = (clave: string, contenido: string) =>
      this.load.svg(clave, svgADataUri(contenido), { scale: RESOLUCION })
    if (!this.registry.get('avatarImagen') && !this.textures.exists('avatar')) svg('avatar', avatarSvg(avatar.apariencia))
    if (!this.textures.exists('companero')) this.load.image('companero', IMAGENES[avatar.companero])
    if (!this.textures.exists('eco')) this.load.image('eco', IMAGENES.eco)
    if (!this.textures.exists('barca')) this.load.image('barca', BARCA)
    const imagen = (clave: string, url: string) => {
      if (!this.textures.exists(clave)) this.load.image(clave, url)
    }
    for (const id of ['central', ...ISLITAS.map((i) => i.id)]) imagen(`agua-${id}`, IMAGEN_AGUA(id))
    for (const i of ISLITAS) {
      imagen(`isla-${i.id}`, IMAGEN_ISLA(i.id))
      imagen(`mentor-${i.id}`, IMAGEN_PERSONAJE(`mentor-${i.id}`))
    }
    imagen('isla-central-apagado', IMAGEN_ISLA('central-apagado'))
    imagen('isla-central-encendido', IMAGEN_ISLA('central-encendido'))
    imagen('brisa', IMAGEN_PERSONAJE('brisa'))
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('oficios')
    this.talleres = new Set(ISLITAS.map((i) => i.id).filter((id) => this.resueltos.includes(`taller:${id}`)))
    this.interactivos = []
    this.zonas = []
    this.brillos = []
    this.marcasTaller.clear()
    this.eco = null

    const camara = this.cameras.main
    camara.setBounds(0, 0, ARCHIPIELAGO.ancho, ARCHIPIELAGO.alto)
    camara.centerOn(CENTRO.x, CENTRO.y)

    this.dibujarMar()

    // --- Islitas: cada una con su edificio y quien trabaja allí ---
    for (const isla of ISLITAS) {
      const p = posicionIslita(isla.angulo)
      const arte = ARTE_ISLAS[isla.id]
      const zona = this.dibujarIsla(isla.id, `isla-${isla.id}`, p.x, p.y, arte).zona
      const nombre = this.add
        .text(p.x, p.y - arte.alto / 2 + 6, isla.nombre, this.estiloEtiqueta(20))
        .setOrigin(0.5, 1)
        .setDepth(PROF_ETIQUETA)
      const mentor = this.add.image(p.x + arte.personaje.x, p.y + arte.personaje.y, `mentor-${isla.id}`).setOrigin(0.5, 1)
      mentor.setScale(ALTO_PERSONAJE / mentor.height).setDepth(profundidad(p.y + arte.fondo) + 0.1)
      this.add
        .text(mentor.x, mentor.y + 2, isla.mentor, this.estiloEtiqueta(14))
        .setOrigin(0.5, 0)
        .setDepth(PROF_ETIQUETA)
      this.agregarInteractivo(isla.id, `mentor_${isla.id}`, mentor, DISTANCIA_ORILLA, false, p.x, p.y, zona)
      const marca = this.add
        // Junto al nombre de la islita, sobre el agua, para que se vea bien encima de cualquier dibujo
        .text(nombre.x + nombre.width / 2 + 20, nombre.y - nombre.height / 2, '★', { fontSize: '30px', color: '#ffd54f', stroke: '#7d6608', strokeThickness: 4 })
        .setOrigin(0.5)
        .setDepth(PROF_ETIQUETA)
        .setVisible(this.talleres.has(isla.id))
      this.marcasTaller.set(isla.id, marca)
    }

    // --- Isla central: Brisa (orilla sur), el faro (noreste) y el letrero de regreso (oeste) ---
    const central = ARTE_ISLAS.central
    this.faro = this.dibujarIsla(
      'central',
      this.faroEncendido ? 'isla-central-encendido' : 'isla-central-apagado',
      CENTRO.x,
      CENTRO.y,
      central
    ).imagen

    const brisa = this.add.image(CENTRO.x + central.personaje.x, CENTRO.y + central.personaje.y, 'brisa').setOrigin(0.5, 1)
    brisa.setScale(ALTO_PERSONAJE / brisa.height).setDepth(profundidad(CENTRO.y + central.fondo) + 0.1)
    this.add.text(brisa.x, brisa.y + 2, 'Brisa', this.estiloEtiqueta(14)).setOrigin(0.5, 0).setDepth(PROF_ETIQUETA)
    this.agregarInteractivo('brisa', 'brisa', brisa, 140, false, brisa.x, CENTRO.y + central.fondo + 50)
    this.indicadorBrisa = this.add
      .text(brisa.x, brisa.y - ALTO_PERSONAJE - 22, '!', { fontFamily: 'sans-serif', fontSize: '40px', fontStyle: 'bold', color: '#ffd54f', stroke: '#1c2833', strokeThickness: 6 })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.brisaEspera())
    this.tweens.add({ targets: this.indicadorBrisa, y: this.indicadorBrisa.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    // El faro es parte del dibujo de la isla: una zona invisible lo hace tocable
    const torre = this.add.zone(CENTRO.x + FARO.x, CENTRO.y + FARO.y, 60, 130)
    this.agregarInteractivo('faro', 'faro_oficios', torre, 150, false, CENTRO.x + FARO.x + 20, CENTRO.y - 150)

    const letrero = this.add
      .text(CENTRO.x - 185, CENTRO.y + 30, '◀ Raíces', this.estiloEtiqueta(17))
      .setOrigin(0.5)
      .setDepth(PROF_ETIQUETA)
    this.agregarInteractivo('muelle', 'muelle_oficios', letrero, 130, false, CENTRO.x - 310, CENTRO.y + 30)

    if (this.faroEncendido) this.iluminarIslitas(0)
    this.actualizarEco()

    // --- Barca del jugador, su personaje y el compañero ---
    const inicio = this.posicionInicial(partida.posicion)
    this.barca = this.add.image(inicio.x, inicio.y, 'barca').setScale(0.45).setDepth(profundidad(inicio.y))
    void vestirBarca(this, this.barca, velaActual())
    const forma = this.registry.get('avatarForma') as AvatarIlustrado | null
    // La cámara acompaña a la barca: el archipiélago es más grande que la pantalla
    camara.startFollow(this.barca, true, 0.08, 0.08)
    this.avatarEnBarca = this.add.image(inicio.x, inicio.y, 'avatar')
    if (avatarImagen && forma) {
      this.escalaAvatar = 80 / forma.altoReferencia
      this.avatarEnBarca.setOrigin(forma.piesX / forma.ancho, forma.piesY / forma.alto)
    } else {
      this.escalaAvatar = 80 / this.avatarEnBarca.height
      this.avatarEnBarca.setOrigin(0.5, 1)
    }
    this.avatarEnBarca.setScale(this.escalaAvatar)
    const alto = ALTO_COMPANERO[avatar.companero] ?? 70
    this.companero = this.add.image(inicio.x - 70, inicio.y - 70, 'companero').setDepth(PROF_COMPANERO)
    this.companero.setScale(alto / this.companero.height)
    this.ultimaPosicionAvisada.set(inicio.x, inicio.y)

    this.avisoInteractuar = this.add
      .text(0, 0, ES_TACTIL ? 'Toca aquí para interactuar' : 'Pulsa E o toca para interactuar', {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        backgroundColor: '#1c2833cc',
        padding: ES_TACTIL ? { x: 16, y: 10 } : { x: 12, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(false)
      .setInteractive({ useHandCursor: true })
    this.avisoInteractuar.on('pointerdown', () => {
      if (this.enDialogo || !this.cercanoActual) return
      this.ignorarToque = true
      this.destino = null
      this.interactuar(this.cercanoActual)
    })

    this.add
      .text(24, 20, 'Archipiélago de los Oficios', {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0e2a3d',
        strokeThickness: 4,
      })
      .setScrollFactor(0)
      .setDepth(PROF_AVISO)

    // --- Controles ---
    const teclado = this.input.keyboard!
    this.flechas = teclado.createCursorKeys()
    this.wasd = teclado.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>
    this.teclaHablar = teclado.addKey(Phaser.Input.Keyboard.KeyCodes.E)
    this.teclaEspacio = teclado.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.ignorarToque || this.enDialogo) {
        this.ignorarToque = false
        return
      }
      this.fijarDestino(p.worldX, p.worldY)
      this.marcarDestino(p.worldX, p.worldY)
    })

    // --- Mensajes desde React ---
    const alAbrirDialogo = () => {
      this.enDialogo = true
      this.destino = null
      this.avisoInteractuar.setVisible(false)
    }
    const alCerrarDialogo = () => {
      this.enDialogo = false
    }
    const alResolver = (id: string) => this.resolver(id)
    const alEncenderFaro = () => this.encenderFaro()
    const alCambiarVela = (vela: string[] | null) => this.cambiarVela(vela)
    const alCambiarEscena = (datos: { escena: string; partida: Partida; resueltos: string[] }) => {
      if (datos.escena === this.scene.key) return
      this.registry.set('partida', datos.partida)
      this.registry.set('resueltos', datos.resueltos)
      this.registry.set('llegaEnBarca', true)
      this.scene.start(datos.escena)
    }

    EventBus.on('dialogo-abierto', alAbrirDialogo)
    EventBus.on('dialogo-cerrado', alCerrarDialogo)
    EventBus.on('pausar', alAbrirDialogo)
    EventBus.on('reanudar', alCerrarDialogo)
    EventBus.on('resolver', alResolver)
    EventBus.on('encender-faro', alEncenderFaro)
    EventBus.on('vela-cambiada', alCambiarVela)
    EventBus.on('cambiar-escena', alCambiarEscena)

    const esCampoDeTexto = (e: EventTarget | null) =>
      e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement ||
      (e instanceof HTMLElement && e.isContentEditable)
    const alEnfocar = (e: FocusEvent) => {
      if (esCampoDeTexto(e.target)) teclado.disableGlobalCapture()
    }
    const alDesenfocar = (e: FocusEvent) => {
      if (esCampoDeTexto(e.target)) teclado.enableGlobalCapture()
    }
    document.addEventListener('focusin', alEnfocar)
    document.addEventListener('focusout', alDesenfocar)

    const limpiar = () => {
      document.removeEventListener('focusin', alEnfocar)
      document.removeEventListener('focusout', alDesenfocar)
      EventBus.off('dialogo-abierto', alAbrirDialogo)
      EventBus.off('dialogo-cerrado', alCerrarDialogo)
      EventBus.off('pausar', alAbrirDialogo)
      EventBus.off('reanudar', alCerrarDialogo)
      EventBus.off('resolver', alResolver)
      EventBus.off('encender-faro', alEncenderFaro)
      EventBus.off('vela-cambiada', alCambiarVela)
      EventBus.off('cambiar-escena', alCambiarEscena)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, limpiar)
    this.events.once(Phaser.Scenes.Events.DESTROY, limpiar)

    EventBus.emit('escena-lista', 'oficios')
  }

  update(time: number, delta: number) {
    if (this.enDialogo) {
      Phaser.Input.Keyboard.JustDown(this.teclaHablar)
      Phaser.Input.Keyboard.JustDown(this.teclaEspacio)
      return
    }
    const dt = delta / 1000
    let dx = 0
    let dy = 0
    if (this.flechas.left.isDown || this.wasd.A.isDown) dx -= 1
    if (this.flechas.right.isDown || this.wasd.D.isDown) dx += 1
    if (this.flechas.up.isDown || this.wasd.W.isDown) dy -= 1
    if (this.flechas.down.isDown || this.wasd.S.isDown) dy += 1

    if (dx !== 0 || dy !== 0) {
      this.destino = null
      const paso = new Phaser.Math.Vector2(dx, dy).normalize().scale(VELOCIDAD * dt)
      this.mover(paso.x, paso.y)
    } else if (this.destino) {
      const distancia = Phaser.Math.Distance.Between(this.barca.x, this.barca.y, this.destino.x, this.destino.y)
      if (distancia < 4) {
        this.destino = null
      } else {
        const angulo = Phaser.Math.Angle.Between(this.barca.x, this.barca.y, this.destino.x, this.destino.y)
        const avance = Math.min(VELOCIDAD * dt, distancia)
        if (!this.navegarHacia(angulo, avance, distancia, dt)) this.destino = null
      }
    }

    // La barca se mece; el personaje va encima y el compañero vuela al lado
    const meneo = Math.sin(time / 500) * 3
    this.barca.setAngle(Math.sin(time / 700) * 2)
    // El personaje va de pie en la cubierta (la barca se voltea según hacia dónde navega)
    const lado = this.barca.flipX ? -1 : 1
    this.avatarEnBarca.setPosition(this.barca.x + CUBIERTA.x * 0.45 * lado, this.barca.y + CUBIERTA.y * 0.45 + meneo)
    this.barca.setDepth(profundidad(this.barca.y))
    this.avatarEnBarca.setDepth(this.barca.depth + 0.05)
    const suavidad = Math.min(1, dt * 4)
    this.companero.x += (this.barca.x - 80 - this.companero.x) * suavidad
    this.companero.y += (this.barca.y - 90 + Math.sin(time / 300) * 6 - this.companero.y) * suavidad

    const cercano = this.interactivoCercano()
    this.cercanoActual = cercano
    const pidio = Phaser.Input.Keyboard.JustDown(this.teclaHablar) || Phaser.Input.Keyboard.JustDown(this.teclaEspacio)
    if (cercano?.automatico) {
      cercano.automatico = false
      this.interactuar(cercano)
    } else if (cercano) {
      this.avisoInteractuar.setPosition(this.barca.x, this.barca.y + 80).setVisible(true)
      if (pidio) this.interactuar(cercano)
    } else {
      this.avisoInteractuar.setVisible(false)
    }

    if (time - this.ultimoAviso > AVISO_POSICION_MS) {
      this.ultimoAviso = time
      if (Phaser.Math.Distance.Between(this.barca.x, this.barca.y, this.ultimaPosicionAvisada.x, this.ultimaPosicionAvisada.y) > 2) {
        this.ultimaPosicionAvisada.set(this.barca.x, this.barca.y)
        const posicion: Posicion = { x: Math.round(this.barca.x), y: Math.round(this.barca.y), mundo: MUNDO_ARCHIPIELAGO }
        EventBus.emit('posicion', posicion)
      }
    }
  }

  // ¿Se puede navegar aquí? (agua, lejos de las orillas y dentro del mapa)
  // ¿Se puede navegar aquí? Se mira el casco (un poco más abajo del centro de la barca),
  // para que al pasar por el norte de una isla la barca no se monte sobre la arena.
  private enAgua(x: number, y: number) {
    if (x < 70 || y < 70 || x > ARCHIPIELAGO.ancho - 70 || y > ARCHIPIELAGO.alto - 70) return false
    return this.zonas.every((zona) => !zona.contains(x, y + CASCO))
  }

  private fijarDestino(x: number, y: number) {
    this.destino = new Phaser.Math.Vector2(x, y)
    this.mejorDistancia = Infinity
    this.sinAvance = 0
  }

  // Navegar hacia un destino tocado: si una isla se interpone, la barca la rodea
  // (siempre por el mismo lado, para no quedarse dudando) y se rinde si deja de acercarse.
  private navegarHacia(angulo: number, avance: number, distancia: number, dt: number) {
    if (distancia < this.mejorDistancia - 1) {
      this.mejorDistancia = distancia
      this.sinAvance = 0
    } else if ((this.sinAvance += dt) > 12) {
      return false
    }
    // Primero todos los giros hacia el lado de siempre; solo si no hay salida, hacia el otro
    const giros = [25, 50, 75, 100, 125]
    const intentos = [0, ...giros.map((g) => g * this.ladoDeRodeo), ...giros.map((g) => -g * this.ladoDeRodeo)]
    for (const giro of intentos) {
      const a = angulo + Phaser.Math.DegToRad(giro)
      const dx = Math.cos(a) * avance
      const dy = Math.sin(a) * avance
      if (this.enAgua(this.barca.x + dx, this.barca.y + dy)) {
        if (giro !== 0) this.ladoDeRodeo = Math.sign(giro)
        if (dx !== 0) this.barca.setFlipX(dx < 0)
        this.barca.setPosition(this.barca.x + dx, this.barca.y + dy)
        return true
      }
    }
    return false
  }

  private mover(dx: number, dy: number) {
    const { x, y } = this.barca
    if (dx !== 0) this.barca.setFlipX(dx < 0)
    if (this.enAgua(x + dx, y + dy)) {
      this.barca.setPosition(x + dx, y + dy)
      return true
    }
    if (this.enAgua(x + dx, y)) {
      this.barca.x = x + dx
      return true
    }
    if (this.enAgua(x, y + dy)) {
      this.barca.y = y + dy
      return true
    }
    return false
  }

  private posicionInicial(guardada: Posicion | null) {
    const muelle = { x: CENTRO.x, y: CENTRO.y + ARTE_ISLAS.central.fondo + 60 }
    if (!guardada || guardada.mundo !== MUNDO_ARCHIPIELAGO) return muelle
    return this.enAgua(guardada.x, guardada.y) ? { x: guardada.x, y: guardada.y } : muelle
  }

  private dibujarMar() {
    this.add.rectangle(0, 0, ARCHIPIELAGO.ancho, ARCHIPIELAGO.alto, Phaser.Display.Color.HexStringToColor(COLOR_MAR).color).setOrigin(0)
    const olas = this.add.graphics().setDepth(1)
    olas.lineStyle(3, 0xffffff, 0.18)
    const azar = new Phaser.Math.RandomDataGenerator(['oficios'])
    for (let i = 0; i < 70; i++) {
      const x = azar.between(40, ARCHIPIELAGO.ancho - 40)
      const y = azar.between(40, ARCHIPIELAGO.alto - 40)
      olas.beginPath()
      olas.arc(x, y, 16, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340))
      olas.strokePath()
    }
  }

  // Agua clara de la orilla (debajo de la barca) + la isla con sus edificios (ordenada con la barca)
  private dibujarIsla(id: string, textura: string, x: number, y: number, arte: ArteIsla) {
    this.add.image(x, y, `agua-${id}`).setScale(arte.escala).setDepth(PROF_AGUA)
    const imagen = this.add.image(x, y, textura).setScale(arte.escala).setDepth(profundidad(y + arte.fondo))
    const zona = zonaIsla(arte, x, y)
    this.zonas.push(zona)
    return { imagen, zona }
  }

  private estiloEtiqueta(tamano: number): Phaser.Types.GameObjects.Text.TextStyle {
    return {
      fontFamily: 'sans-serif',
      fontSize: `${tamano}px`,
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#0e2a3d',
      strokeThickness: 4,
    }
  }

  private agregarInteractivo(
    id: string,
    nudo: string,
    visual: Interactivo['visual'],
    radio: number,
    automatico: boolean,
    x: number,
    y: number,
    zona?: Phaser.Geom.Polygon
  ) {
    const interactivo: Interactivo = { id, nudo, x, y, radio, visual, activo: true, automatico, zona }
    this.interactivos.push(interactivo)
    visual.setInteractive({ useHandCursor: true })
    visual.on('pointerdown', () => {
      if (this.enDialogo || !interactivo.activo) return
      this.ignorarToque = true
      if (this.distanciaA(interactivo) < interactivo.radio) {
        this.destino = null
        this.interactuar(interactivo)
      } else {
        // Tocar algo lejano: navegar hasta su orilla (el punto más cercano a la barca)
        const meta = zona ? this.orillaCercana(zona) : { x, y }
        this.fijarDestino(meta.x, meta.y)
        this.marcarDestino(meta.x, meta.y)
      }
    })
  }

  private distanciaA(i: Interactivo) {
    if (i.zona) return distanciaAZona(i.zona, this.barca.x, this.barca.y)
    return Phaser.Math.Distance.Between(this.barca.x, this.barca.y, i.x, i.y)
  }

  // Punto de agua junto a la orilla de una zona, del lado donde está la barca
  private orillaCercana(zona: Phaser.Geom.Polygon) {
    const p = puntoMasCercano(zona, this.barca.x, this.barca.y)
    const a = Math.atan2(this.barca.y - p.y, this.barca.x - p.x)
    return { x: p.x + Math.cos(a) * 45, y: p.y + Math.sin(a) * 45 }
  }

  private interactivoCercano() {
    let elegido: Interactivo | null = null
    let menor = Infinity
    for (const i of this.interactivos) {
      if (!i.activo) continue
      const d = this.distanciaA(i)
      if (d < i.radio && d < menor) {
        elegido = i
        menor = d
      }
    }
    return elegido
  }

  private interactuar(i: Interactivo) {
    if (i.id === 'brisa') this.indicadorBrisa.setVisible(false)
    this.avisoInteractuar.setVisible(false)
    EventBus.emit('hablar', i.nudo)
  }

  private marcarDestino(x: number, y: number) {
    const anillo = this.add.circle(x, y, 14).setStrokeStyle(3, 0xffffff, 0.9).setDepth(PROF_AVISO)
    this.tweens.add({ targets: anillo, scale: 2, alpha: 0, duration: 500, onComplete: () => anillo.destroy() })
  }

  private brisaEspera() {
    return !this.resueltos.includes('brisa') || (this.faroEncendido && !this.resueltos.includes('brisa-despedida'))
  }

  // El Eco aparece cerca del faro cuando ya se visitaron cuatro islitas
  private actualizarEco() {
    if (this.eco || this.resueltos.includes('eco-oficios') || this.faroEncendido || this.talleres.size < 4) return
    // A la derecha del faro, en el canal hacia el taller de colores
    const x = CENTRO.x + 270
    const y = CENTRO.y - 20
    this.eco = this.add.image(x, y, 'eco').setDepth(profundidad(y + 60)).setAlpha(0)
    this.eco.setScale(170 / this.eco.height)
    this.tweens.add({ targets: this.eco, alpha: 0.85, duration: 1200 })
    this.tweens.add({ targets: this.eco, y: y - 8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('eco', 'eco_oficios', this.eco, 170, true, x, y + 60)
  }

  private resolver(id: string) {
    this.resueltos.push(id)
    if (id.startsWith('taller:')) {
      const taller = id.slice(7)
      this.talleres.add(taller)
      const marca = this.marcasTaller.get(taller)
      if (marca && !marca.visible) {
        marca.setVisible(true).setScale(0)
        this.tweens.add({ targets: marca, scale: 1, duration: 600, ease: 'Back.easeOut' })
      }
      this.actualizarEco()
    } else if (id === 'eco') {
      const i = this.interactivos.find((x) => x.id === 'eco')
      if (i && this.eco) {
        i.activo = false
        this.eco.disableInteractive()
        this.tweens.killTweensOf(this.eco)
        this.tweens.add({ targets: this.eco, alpha: 0, scale: this.eco.scale * 1.4, duration: 800 })
      }
    }
  }

  private iluminarIslitas(duracion: number) {
    for (const isla of ISLITAS) {
      const p = posicionIslita(isla.angulo)
      const borde = Phaser.Geom.Rectangle.FromPoints(zonaIsla(ARTE_ISLAS[isla.id], p.x, p.y).points)
      const brillo = this.add
        .image(borde.centerX, borde.centerY, this.texturaResplandor())
        .setDisplaySize(borde.width * 1.35, borde.height * 1.6)
        .setDepth(PROF_AGUA - 0.5)
        .setAlpha(0)
      this.tweens.add({ targets: brillo, alpha: 1, duration: Math.max(1, duracion), delay: duracion ? ISLITAS.indexOf(isla) * 200 : 0 })
      this.brillos.push(brillo)
    }
  }

  // Luz suave (degradado radial) que rodea las islitas cuando el faro está encendido
  private texturaResplandor() {
    const clave = 'resplandor-islita'
    if (!this.textures.exists(clave)) {
      const lienzo = this.textures.createCanvas(clave, 256, 256)!
      const ctx = lienzo.getContext()
      const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128)
      g.addColorStop(0, 'rgba(255, 243, 176, 0.55)')
      g.addColorStop(0.6, 'rgba(255, 243, 176, 0.25)')
      g.addColorStop(1, 'rgba(255, 243, 176, 0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 256, 256)
      lienzo.refresh()
    }
    return clave
  }

  private encenderFaro() {
    if (this.faroEncendido) return
    this.faroEncendido = true
    this.faro.setTexture('isla-central-encendido')
    this.iluminarIslitas(800)
    this.indicadorBrisa.setVisible(true)
    EventBus.emit('faro-encendido', 'oficios')
  }

  private cambiarVela(vela: string[] | null) {
    if (this.barca) void vestirBarca(this, this.barca, vela)
  }
}
