import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { BARCA, vestirBarca } from '../arte/barcaIlustrada'
import { fondoExtendido, limitarCamara } from '../arte/fondoExtendido'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto III — Ciudad de los Vínculos
//  El jugador camina por la ciudad: plaza (Celeste), faro en la colina,
//  y tres barrios con un conflicto cada uno (dos personas por conflicto).
//  Fondo ilustrado de día (faro apagado) y de noche con las ventanas encendidas.
// ======================================================

export const CIUDAD = { ancho: 2190, alto: 1232 }
const FONDO_DIA = '/fondos/ciudad-dia.jpg'
const FONDO_NOCHE = '/fondos/ciudad-noche.jpg'
export const MUNDO_CIUDAD = 20 // marca de las posiciones guardadas en esta región

const VELOCIDAD = 320
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_JUGADOR = 150
const ALTO_PERSONA = 140
const ALTO_ECO = 170
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 52 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const ORILLA = 1140 // el extremo del muelle; más abajo, todo es mar

// Lo que está más abajo en pantalla se dibuja delante
const profundidad = (y: number) => 10 + y / 10
const PROF_ETIQUETA = 300
const PROF_AVISO = 320

// Lugares de la ciudad (coordenadas del mundo de 2190 × 1232, sobre la ilustración)
const LUGARES = {
  inicio: { x: 1095, y: 950 }, // en el malecón, junto al muelle
  plaza: { x: 1095, y: 610 },
  faro: { x: 870, y: 170 },
  puertaFaro: { x: 1030, y: 390 }, // al pie de la escalera de la colina
  muelle: { x: 1095, y: 1040 },
  eco: { x: 1095, y: 470 },
}

// Las personas de la ciudad. `conflicto` agrupa a las dos partes de cada uno.
const PERSONAS = [
  { id: 'celeste', nombre: 'Celeste', x: 1185, y: 720, conflicto: null },
  { id: 'dani', nombre: 'Dani', x: 470, y: 830, conflicto: 'amistad' },
  { id: 'leo', nombre: 'Leo', x: 620, y: 735, conflicto: 'amistad' },
  { id: 'yuli', nombre: 'Yuli', x: 1580, y: 845, conflicto: 'familia' },
  { id: 'rosa', nombre: 'Rosa', x: 1770, y: 835, conflicto: 'familia' },
  { id: 'sami', nombre: 'Sami', x: 1300, y: 940, conflicto: 'pareja' },
  { id: 'andy', nombre: 'Andy', x: 1960, y: 930, conflicto: 'pareja' },
] as const

// Tierra firme (fuera de este contorno está el mar)
const TIERRA = new Phaser.Geom.Polygon([
  0, 430, 100, 300, 300, 240, 470, 180, 540, 90, 650, 20, 1450, 20, 1520, 120, 1700, 170, 2190, 200,
  2190, 950, 2050, 985, 1900, 1010, 1180, 1010, 1180, 1140, 1010, 1140, 1010, 1010, 500, 1000, 300, 1010, 0, 900,
])

// Edificios, rocas y la fuente (no se puede caminar a través de ellos)
const OBSTACULOS = [
  new Phaser.Geom.Rectangle(150, 290, 345, 255), // escuela
  new Phaser.Geom.Rectangle(780, 40, 170, 280), // faro
  new Phaser.Geom.Rectangle(640, 225, 330, 160), // rocas de la colina
  new Phaser.Geom.Rectangle(1250, 330, 190, 160), // casas de arriba
  new Phaser.Geom.Rectangle(1460, 210, 200, 150),
  new Phaser.Geom.Rectangle(1730, 250, 200, 150),
  new Phaser.Geom.Rectangle(1450, 410, 175, 160),
  new Phaser.Geom.Rectangle(1640, 400, 165, 170),
  new Phaser.Geom.Rectangle(1890, 380, 200, 180),
  new Phaser.Geom.Rectangle(1440, 600, 300, 195), // casas de abajo
  new Phaser.Geom.Rectangle(1750, 610, 210, 180),
  new Phaser.Geom.Rectangle(530, 650, 160, 60), // gradas
  new Phaser.Geom.Rectangle(340, 860, 180, 60),
  new Phaser.Geom.Rectangle(0, 860, 300, 200), // acantilado
]
const FUENTE = new Phaser.Geom.Circle(LUGARES.plaza.x, LUGARES.plaza.y, 75)

interface Interactivo {
  id: string
  nudo: string
  x: number
  y: number
  radio: number
  visual: Phaser.GameObjects.Image | Phaser.GameObjects.Zone
  activo: boolean
  automatico: boolean
}

export class CiudadScene extends Phaser.Scene {
  private jugador!: Phaser.GameObjects.Image
  private companero!: Phaser.GameObjects.Image
  private companeroEnSuelo = false
  private barca!: Phaser.GameObjects.Image
  private fondoNoche!: Phaser.GameObjects.Container
  private eco: Phaser.GameObjects.Image | null = null
  private indicadorCeleste!: Phaser.GameObjects.Text
  private burbujas = new Map<string, Phaser.GameObjects.Text[]>()
  private avisoInteractuar!: Phaser.GameObjects.Text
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
  private resueltos: string[] = []
  private ultimaPosicionAvisada = new Phaser.Math.Vector2()
  private ultimoAviso = 0
  private altoJugador = ALTO_JUGADOR
  private ladoDeRodeo = 1
  private mejorDistancia = Infinity
  private sinAvance = 0

  constructor() {
    super('CiudadScene')
  }

  preload() {
    const avatar = this.registry.get('avatar') as Avatar
    const svg = (clave: string, contenido: string) => {
      if (!this.textures.exists(clave)) this.load.svg(clave, svgADataUri(contenido), { scale: RESOLUCION })
    }
    if (!this.registry.get('avatarImagen') && !this.textures.exists('avatar')) svg('avatar', avatarSvg(avatar.apariencia))
    if (!this.textures.exists('companero')) this.load.image('companero', IMAGENES[avatar.companero])
    if (!this.textures.exists('eco')) this.load.image('eco', IMAGENES.eco)
    if (!this.textures.exists('barca')) this.load.image('barca', BARCA)
    this.load.image('ciudad-dia', FONDO_DIA)
    this.load.image('ciudad-noche', FONDO_NOCHE)
    for (const p of PERSONAS) {
      if (!this.textures.exists(`persona-${p.id}`)) this.load.image(`persona-${p.id}`, `/personajes/persona-${p.id}.webp`)
    }
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('vinculos')
    this.interactivos = []
    this.burbujas.clear()
    this.eco = null

    const camara = this.cameras.main
    const fijarEnPantalla = limitarCamara(this, CIUDAD.ancho, CIUDAD.alto)

    // Fondo de día y, encima, el de noche con las ventanas encendidas (visible al encender el faro)
    fondoExtendido(this, 'ciudad-dia', CIUDAD.ancho, CIUDAD.alto).setDepth(0)
    this.fondoNoche = fondoExtendido(this, 'ciudad-noche', CIUDAD.ancho, CIUDAD.alto)
      .setDepth(0.5)
      .setAlpha(this.faroEncendido ? 1 : 0)
    this.etiqueta(430, 955, 'Barrio de la Cancha', 20)
    this.etiqueta(1680, 175, 'Barrio de las Casas', 20)
    this.etiqueta(1640, 1000, 'El Malecón', 20)

    // --- Faro de la colina: una zona invisible sobre su dibujo ---
    const torre = this.add.zone(LUGARES.faro.x, LUGARES.faro.y, 150, 300)
    this.agregarInteractivo('faro', 'faro_vinculos', torre, 150, false, LUGARES.puertaFaro.x, LUGARES.puertaFaro.y)

    // --- Personas ---
    for (const p of PERSONAS) {
      const figura = this.add.image(p.x, p.y, `persona-${p.id}`).setOrigin(0.5, 1)
      figura.setScale(ALTO_PERSONA / figura.height).setDepth(profundidad(p.y))
      this.add.text(p.x, p.y + 4, p.nombre, this.estiloEtiqueta(15)).setOrigin(0.5, 0).setDepth(PROF_ETIQUETA)
      this.agregarInteractivo(p.id, p.id, figura, 120, false, p.x, p.y - 40)
      if (p.conflicto && !this.resueltos.includes(`mediacion:${p.conflicto}`)) {
        // Una burbuja de "…" sobre quienes tienen un conflicto pendiente
        const burbuja = this.add
          .text(p.x + 26, p.y - ALTO_PERSONA - 6, '…', {
            fontFamily: 'sans-serif',
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#1c2833',
            backgroundColor: '#ffffff',
            padding: { x: 8, y: 0 },
          })
          .setOrigin(0.5)
          .setDepth(PROF_ETIQUETA)
        this.tweens.add({ targets: burbuja, y: burbuja.y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
        this.burbujas.set(p.conflicto, [...(this.burbujas.get(p.conflicto) ?? []), burbuja])
      }
    }
    const celeste = PERSONAS[0]
    this.indicadorCeleste = this.add
      .text(celeste.x, celeste.y - ALTO_PERSONA - 24, '!', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffd54f',
        stroke: '#1c2833',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.celesteEspera())
    this.tweens.add({ targets: this.indicadorCeleste, y: this.indicadorCeleste.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    // --- Muelle y barca ---
    this.barca = this.add.image(LUGARES.muelle.x + 170, 1105, 'barca').setScale(0.45).setDepth(profundidad(1105))
    void vestirBarca(this, this.barca, velaActual())
    this.tweens.add({ targets: this.barca, angle: 2, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('muelle', 'muelle_vinculos', this.barca, 170, false, LUGARES.muelle.x, LUGARES.muelle.y)

    this.actualizarEco()

    // --- Jugador y compañero ---
    const inicio = this.posicionInicial(partida.posicion)
    const forma = this.registry.get('avatarForma') as AvatarIlustrado | null
    this.jugador = this.add.image(inicio.x, inicio.y, 'avatar')
    if (avatarImagen && forma) {
      // El punto (x, y) del jugador son sus pies
      this.jugador.setScale(ALTO_JUGADOR / forma.altoReferencia).setOrigin(forma.piesX / forma.ancho, forma.piesY / forma.alto)
    } else {
      this.jugador.setScale(ALTO_JUGADOR / this.jugador.height).setOrigin(0.5, 1)
    }
    this.altoJugador = ALTO_JUGADOR
    this.companero = this.add.image(inicio.x - 70, inicio.y - ALTO_JUGADOR, 'companero')
    this.companero.setScale((ALTO_COMPANERO[avatar.companero] ?? 70) / this.companero.height)
    this.companeroEnSuelo = avatar.companero === 'coral'
    this.ultimaPosicionAvisada.set(inicio.x, inicio.y)
    camara.startFollow(this.jugador, true, 0.1, 0.1)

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

    const titulo = this.add
      .text(24, 20, 'Ciudad de los Vínculos', {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0e2a3d',
        strokeThickness: 4,
      })
      .setScrollFactor(0)
      .setDepth(PROF_AVISO)
    fijarEnPantalla(titulo, 24, 20)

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
      const y = Math.min(p.worldY, ORILLA - 5)
      this.fijarDestino(p.worldX, y)
      this.marcarDestino(p.worldX, y)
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
    const alCambiarVela = (vela: string[] | null) => {
      if (this.barca) void vestirBarca(this, this.barca, vela)
    }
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

    EventBus.emit('escena-lista', 'vinculos')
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
      const distancia = Phaser.Math.Distance.Between(this.jugador.x, this.jugador.y, this.destino.x, this.destino.y)
      if (distancia < 4) {
        this.destino = null
      } else {
        const angulo = Phaser.Math.Angle.Between(this.jugador.x, this.jugador.y, this.destino.x, this.destino.y)
        const avance = Math.min(VELOCIDAD * dt, distancia)
        if (!this.caminarHacia(angulo, avance, distancia, dt)) this.destino = null
      }
    }
    this.jugador.setDepth(profundidad(this.jugador.y))

    // El compañero sigue al jugador (Coral camina; los demás vuelan)
    const suavidad = Math.min(1, dt * 4)
    const objetivoX = this.jugador.x - (this.companeroEnSuelo ? 85 : 70)
    const objetivoY = this.companeroEnSuelo
      ? this.jugador.y - this.companero.displayHeight / 2
      : this.jugador.y - this.altoJugador + Math.sin(time / 300) * 6
    this.companero.x += (objetivoX - this.companero.x) * suavidad
    this.companero.y += (objetivoY - this.companero.y) * suavidad
    this.companero.setDepth(this.companeroEnSuelo ? profundidad(this.jugador.y) + 0.1 : PROF_ETIQUETA - 1)

    const cercano = this.interactivoCercano()
    this.cercanoActual = cercano
    const pidio = Phaser.Input.Keyboard.JustDown(this.teclaHablar) || Phaser.Input.Keyboard.JustDown(this.teclaEspacio)
    if (cercano?.automatico) {
      cercano.automatico = false
      this.interactuar(cercano)
    } else if (cercano) {
      this.avisoInteractuar.setPosition(this.jugador.x, this.jugador.y + 30).setVisible(true)
      if (pidio) this.interactuar(cercano)
    } else {
      this.avisoInteractuar.setVisible(false)
    }

    if (time - this.ultimoAviso > AVISO_POSICION_MS) {
      this.ultimoAviso = time
      if (Phaser.Math.Distance.Between(this.jugador.x, this.jugador.y, this.ultimaPosicionAvisada.x, this.ultimaPosicionAvisada.y) > 2) {
        this.ultimaPosicionAvisada.set(this.jugador.x, this.jugador.y)
        const posicion: Posicion = { x: Math.round(this.jugador.x), y: Math.round(this.jugador.y), mundo: MUNDO_CIUDAD }
        EventBus.emit('posicion', posicion)
      }
    }
  }

  // ¿Se puede caminar aquí? (los pies del jugador: fuera del mar, de los edificios y de la fuente)
  private libre(x: number, y: number) {
    if (x < 40 || y < 60 || x > CIUDAD.ancho - 40 || y > ORILLA) return false
    if (!TIERRA.contains(x, y) || FUENTE.contains(x, y)) return false
    return OBSTACULOS.every((r) => !r.contains(x, y))
  }

  // Caminar hacia donde se tocó: si algo estorba (la fuente, una casa), lo rodea
  // siempre por el mismo lado, y se rinde si deja de acercarse.
  private caminarHacia(angulo: number, avance: number, distancia: number, dt: number) {
    if (distancia < this.mejorDistancia - 1) {
      this.mejorDistancia = distancia
      this.sinAvance = 0
    } else if ((this.sinAvance += dt) > 6) {
      return false
    }
    const giros = [25, 50, 75, 100, 125]
    const intentos = [0, ...giros.map((g) => g * this.ladoDeRodeo), ...giros.map((g) => -g * this.ladoDeRodeo)]
    for (const giro of intentos) {
      const a = angulo + Phaser.Math.DegToRad(giro)
      const dx = Math.cos(a) * avance
      const dy = Math.sin(a) * avance
      if (this.libre(this.jugador.x + dx, this.jugador.y + dy)) {
        if (giro !== 0) this.ladoDeRodeo = Math.sign(giro)
        if (dx !== 0) this.jugador.setFlipX(dx < 0)
        this.jugador.setPosition(this.jugador.x + dx, this.jugador.y + dy)
        return true
      }
    }
    return false
  }

  private fijarDestino(x: number, y: number) {
    this.destino = new Phaser.Math.Vector2(x, y)
    this.mejorDistancia = Infinity
    this.sinAvance = 0
  }

  private mover(dx: number, dy: number) {
    const { x, y } = this.jugador
    if (dx !== 0) this.jugador.setFlipX(dx < 0)
    if (this.libre(x + dx, y + dy)) {
      this.jugador.setPosition(x + dx, y + dy)
      return true
    }
    if (this.libre(x + dx, y)) {
      this.jugador.x = x + dx
      return true
    }
    if (this.libre(x, y + dy)) {
      this.jugador.y = y + dy
      return true
    }
    return false
  }

  private posicionInicial(guardada: Posicion | null) {
    if (this.registry.get('llegaEnBarca')) {
      this.registry.set('llegaEnBarca', false)
      return LUGARES.inicio
    }
    if (!guardada || guardada.mundo !== MUNDO_CIUDAD) return LUGARES.inicio
    return this.libre(guardada.x, guardada.y) ? { x: guardada.x, y: guardada.y } : LUGARES.inicio
  }

  private etiqueta(x: number, y: number, texto: string, tamano: number) {
    return this.add.text(x, y, texto, this.estiloEtiqueta(tamano)).setOrigin(0.5).setDepth(PROF_ETIQUETA)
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

  // ---------------- Interacción ----------------
  private agregarInteractivo(
    id: string,
    nudo: string,
    visual: Interactivo['visual'],
    radio: number,
    automatico: boolean,
    x: number,
    y: number
  ) {
    const interactivo: Interactivo = { id, nudo, x, y, radio, visual, activo: true, automatico }
    this.interactivos.push(interactivo)
    visual.setInteractive({ useHandCursor: true })
    visual.on('pointerdown', () => {
      if (this.enDialogo || !interactivo.activo) return
      this.ignorarToque = true
      if (this.distanciaA(interactivo) < interactivo.radio) {
        this.destino = null
        this.interactuar(interactivo)
      } else {
        // Tocar a alguien lejano: caminar hasta su lado (el que queda hacia el jugador)
        const lado = this.jugador.x < interactivo.x ? -1 : 1
        let x = interactivo.x + lado * 80
        const y = Math.min(interactivo.y + 40, ORILLA - 5)
        if (!this.libre(x, y)) x = interactivo.x - lado * 80
        this.fijarDestino(x, y)
        this.marcarDestino(x, y)
      }
    })
  }

  private distanciaA(i: Interactivo) {
    return Phaser.Math.Distance.Between(this.jugador.x, this.jugador.y, i.x, i.y)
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
    if (i.id === 'celeste') this.indicadorCeleste.setVisible(false)
    this.avisoInteractuar.setVisible(false)
    EventBus.emit('hablar', i.nudo)
  }

  private marcarDestino(x: number, y: number) {
    const anillo = this.add.circle(x, y, 14).setStrokeStyle(3, 0xffffff, 0.9).setDepth(PROF_AVISO)
    this.tweens.add({ targets: anillo, scale: 2, alpha: 0, duration: 500, onComplete: () => anillo.destroy() })
  }

  private celesteEspera() {
    return !this.resueltos.includes('celeste') || (this.faroEncendido && !this.resueltos.includes('celeste-despedida'))
  }

  private mediacionesHechas() {
    return ['amistad', 'familia', 'pareja'].filter((c) => this.resueltos.includes(`mediacion:${c}`)).length
  }

  // El Eco aparece en la plaza, junto a la fuente, cuando ya se resolvieron dos conflictos
  private actualizarEco() {
    if (this.eco || this.resueltos.includes('eco-vinculos') || this.faroEncendido || this.mediacionesHechas() < 2) return
    const { x, y } = LUGARES.eco
    this.eco = this.add.image(x, y, 'eco').setDepth(profundidad(y)).setAlpha(0)
    this.eco.setScale(ALTO_ECO / this.eco.height)
    this.tweens.add({ targets: this.eco, alpha: 0.85, duration: 1200 })
    this.tweens.add({ targets: this.eco, y: y - 8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('eco', 'eco_vinculos', this.eco, 140, true, x, y + 60)
  }

  private resolver(id: string) {
    this.resueltos.push(id)
    if (id.startsWith('mediacion:')) {
      for (const burbuja of this.burbujas.get(id.slice(10)) ?? []) {
        this.tweens.killTweensOf(burbuja)
        this.tweens.add({ targets: burbuja, alpha: 0, scale: 1.6, duration: 600, onComplete: () => burbuja.destroy() })
      }
      this.burbujas.delete(id.slice(10))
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

  private encenderFaro() {
    if (this.faroEncendido) return
    this.faroEncendido = true
    // Cae la noche y se encienden las ventanas de toda la ciudad
    this.tweens.add({ targets: this.fondoNoche, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' })
    this.indicadorCeleste.setVisible(true)
    EventBus.emit('faro-encendido', 'vinculos')
  }
}
