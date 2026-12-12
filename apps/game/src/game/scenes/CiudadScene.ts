import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { COLOR_MAR } from '../arte/isla'
import { faroPequenoSvg, personaSvg } from '../arte/barca'
import { BARCA, vestirBarca } from '../arte/barcaIlustrada'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto III — Ciudad de los Vínculos
//  El jugador camina por la ciudad: plaza (Celeste), faro en la colina,
//  y tres barrios con un conflicto cada uno (dos personas por conflicto).
//  Dibujos provisionales: se reemplazarán por la ilustración de la ciudad.
// ======================================================

export const CIUDAD = { ancho: 2190, alto: 1222 }
export const MUNDO_CIUDAD = 20 // marca de las posiciones guardadas en esta región

const VELOCIDAD = 320
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_JUGADOR = 150
const ALTO_PERSONA = 140
const ALTO_ECO = 170
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 52 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const ORILLA = 1050 // más abajo de esta línea está el mar

// Lo que está más abajo en pantalla se dibuja delante
const profundidad = (y: number) => 10 + y / 10
const PROF_ETIQUETA = 300
const PROF_AVISO = 320

// Lugares de la ciudad (coordenadas del mundo de 2190 × 1222)
const LUGARES = {
  inicio: { x: 1095, y: 940 }, // en el muelle, al llegar
  plaza: { x: 1095, y: 610 },
  faro: { x: 1095, y: 175 },
  puertaFaro: { x: 1095, y: 320 },
  muelle: { x: 1095, y: 1010 },
  eco: { x: 1095, y: 455 },
}

// Las personas de la ciudad. `conflicto` agrupa a las dos partes de cada uno.
const PERSONAS = [
  { id: 'celeste', nombre: 'Celeste', x: 1215, y: 700, ropa: '#2471a3', piel: '#a0522d', pelo: '#1c1c1c', conflicto: null },
  { id: 'dani', nombre: 'Dani', x: 690, y: 470, ropa: '#e67e22', piel: '#d9a066', pelo: '#2c1a0e', conflicto: 'amistad' },
  { id: 'leo', nombre: 'Leo', x: 400, y: 735, ropa: '#27ae60', piel: '#8d5524', pelo: '#111111', conflicto: 'amistad' },
  { id: 'yuli', nombre: 'Yuli', x: 1640, y: 440, ropa: '#c0392b', piel: '#c68a5e', pelo: '#3b2414', conflicto: 'familia' },
  { id: 'rosa', nombre: 'Rosa', x: 1905, y: 430, ropa: '#7d3c98', piel: '#a0522d', pelo: '#5d5d5d', conflicto: 'familia' },
  { id: 'sami', nombre: 'Sami', x: 1480, y: 990, ropa: '#f1c40f', piel: '#e0ac69', pelo: '#4a2c17', conflicto: 'pareja' },
  { id: 'andy', nombre: 'Andy', x: 1860, y: 985, ropa: '#34495e', piel: '#c68a5e', pelo: '#111111', conflicto: 'pareja' },
] as const

// Edificios y obstáculos (no se puede caminar a través de ellos)
const OBSTACULOS = [
  new Phaser.Geom.Rectangle(160, 150, 380, 180), // escuela
  new Phaser.Geom.Rectangle(1560, 170, 160, 190), // casas
  new Phaser.Geom.Rectangle(1745, 160, 160, 200),
  new Phaser.Geom.Rectangle(1930, 175, 160, 185),
  new Phaser.Geom.Rectangle(1560, 650, 170, 170),
  new Phaser.Geom.Rectangle(1900, 640, 180, 180),
  new Phaser.Geom.Rectangle(1050, 120, 90, 150), // faro
]
const FUENTE = new Phaser.Geom.Circle(LUGARES.plaza.x, LUGARES.plaza.y, 55)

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
  private faro!: Phaser.GameObjects.Image
  private ventanas: Phaser.GameObjects.Rectangle[] = []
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
    svg('faro-ciudad-apagado', faroPequenoSvg(false))
    svg('faro-ciudad-encendido', faroPequenoSvg(true))
    for (const p of PERSONAS) svg(`persona-${p.id}`, personaSvg(p.ropa, p.piel, p.pelo))
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('vinculos')
    this.interactivos = []
    this.ventanas = []
    this.burbujas.clear()
    this.eco = null

    const camara = this.cameras.main
    camara.setBounds(0, 0, CIUDAD.ancho, CIUDAD.alto)

    this.dibujarCiudad()

    // --- Faro de la colina ---
    this.faro = this.add
      .image(LUGARES.faro.x, LUGARES.faro.y, this.faroEncendido ? 'faro-ciudad-encendido' : 'faro-ciudad-apagado')
      .setScale(0.75)
      .setDepth(profundidad(265))
    this.agregarInteractivo('faro', 'faro_vinculos', this.faro, 130, false, LUGARES.puertaFaro.x, LUGARES.puertaFaro.y)
    this.etiqueta(LUGARES.faro.x, 40, 'Faro de los Vínculos', 18)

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
    this.barca = this.add.image(LUGARES.muelle.x - 70, ORILLA + 75, 'barca').setScale(0.45).setDepth(profundidad(ORILLA + 75))
    void vestirBarca(this, this.barca, velaActual())
    this.tweens.add({ targets: this.barca, angle: 2, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('muelle', 'muelle_vinculos', this.barca, 170, false, LUGARES.muelle.x, LUGARES.muelle.y)

    if (this.faroEncendido) this.encenderVentanas(0)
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

    this.add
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
      this.destino = new Phaser.Math.Vector2(p.worldX, y)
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
        if (!this.mover(Math.cos(angulo) * avance, Math.sin(angulo) * avance)) this.destino = null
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
    if (x < 70 || y < 90 || x > CIUDAD.ancho - 70 || y > ORILLA) return false
    if (FUENTE.contains(x, y)) return false
    return OBSTACULOS.every((r) => !r.contains(x, y))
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

  // ---------------- Dibujo provisional de la ciudad ----------------
  private dibujarCiudad() {
    const g = this.add.graphics().setDepth(1)
    // Suelo, mar y malecón
    g.fillStyle(0xe9dcc0, 1).fillRect(0, 0, CIUDAD.ancho, CIUDAD.alto)
    g.fillStyle(Phaser.Display.Color.HexStringToColor(COLOR_MAR).color, 1).fillRect(0, ORILLA + 20, CIUDAD.ancho, CIUDAD.alto)
    g.fillStyle(0xd5c4a1, 1).fillRect(0, 930, CIUDAD.ancho, ORILLA + 20 - 930)
    g.lineStyle(4, 0x7b6a4a, 1).lineBetween(0, ORILLA + 20, CIUDAD.ancho, ORILLA + 20)
    for (let x = 20; x < CIUDAD.ancho; x += 60) g.fillStyle(0x7b6a4a, 1).fillRect(x, ORILLA + 4, 6, 18)
    // Olas
    g.lineStyle(3, 0xffffff, 0.2)
    const azar = new Phaser.Math.RandomDataGenerator(['vinculos'])
    for (let i = 0; i < 30; i++) {
      const x = azar.between(30, CIUDAD.ancho - 30)
      const y = azar.between(ORILLA + 60, CIUDAD.alto - 20)
      g.beginPath()
      g.arc(x, y, 14, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340))
      g.strokePath()
    }
    // Calles: una avenida y la calle que baja de la colina al muelle
    g.fillStyle(0xbfb8a8, 1).fillRect(70, 575, CIUDAD.ancho - 140, 80)
    g.fillStyle(0xbfb8a8, 1).fillRect(1055, 300, 80, 640)
    // Colina del faro
    g.fillStyle(0x7dbb6a, 1).fillEllipse(LUGARES.faro.x, 230, 520, 230)
    g.fillStyle(0x9bd18a, 1).fillEllipse(LUGARES.faro.x, 215, 380, 150)
    // Plaza y fuente
    g.fillStyle(0xd9c9a3, 1).fillCircle(LUGARES.plaza.x, LUGARES.plaza.y, 165)
    g.fillStyle(0xbfa97a, 1).fillCircle(LUGARES.plaza.x, LUGARES.plaza.y, 60)
    g.fillStyle(0x7fb3d5, 1).fillCircle(LUGARES.plaza.x, LUGARES.plaza.y, 48)
    for (const [ax, ay] of [[-130, -100], [130, -100], [-140, 110], [140, 110]]) {
      g.fillStyle(0x3d7d41, 1).fillCircle(LUGARES.plaza.x + ax, LUGARES.plaza.y + ay, 30)
    }
    this.etiqueta(LUGARES.plaza.x, LUGARES.plaza.y + 175, 'Plaza', 18)

    // Barrio de la Cancha: escuela, cancha y gradas
    g.fillStyle(0x58a55c, 1).fillRect(200, 380, 440, 170)
    g.lineStyle(3, 0xffffff, 0.9).strokeRect(215, 395, 410, 140).lineBetween(420, 395, 420, 535)
    g.strokeCircle(420, 465, 30)
    g.fillStyle(0xa6acaf, 1).fillRect(200, 690, 440, 26).fillRect(200, 724, 440, 26)
    this.edificio(160, 150, 380, 180, 0xf5cba7, 0xa93226, 6)
    this.etiqueta(350, 110, 'Barrio de la Cancha', 20)

    // Barrio de las Casas
    const casas: [number, number, number, number, number][] = [
      [1560, 170, 160, 190, 0xf9e79f],
      [1745, 160, 160, 200, 0xaed6f1],
      [1930, 175, 160, 185, 0xf5b7b1],
      [1560, 650, 170, 170, 0xd2b4de],
      [1900, 640, 180, 180, 0xa9dfbf],
    ]
    for (const [x, y, w, h, color] of casas) this.edificio(x, y, w, h, color, 0x8e4b2e, 2)
    this.etiqueta(1825, 110, 'Barrio de las Casas', 20)

    // Malecón: bancos y farolas
    for (const x of [1350, 1650, 2000]) {
      g.fillStyle(0x8b5a2b, 1).fillRect(x - 40, 955, 80, 14)
    }
    this.etiqueta(1680, 900, 'El Malecón', 20)

    // Muelle
    const m = this.add.graphics().setDepth(profundidad(ORILLA))
    m.fillStyle(0x8b5a2b, 1).fillRect(LUGARES.muelle.x - 40, ORILLA - 10, 80, 140)
    m.lineStyle(2, 0x5d3a1a, 1)
    for (let y = ORILLA; y < ORILLA + 130; y += 18) m.lineBetween(LUGARES.muelle.x - 40, y, LUGARES.muelle.x + 40, y)
  }

  // Un edificio sencillo: fachada, techo y ventanas (que se encienden con el faro)
  private edificio(x: number, y: number, w: number, h: number, fachada: number, techo: number, nVentanas: number) {
    const g = this.add.graphics().setDepth(profundidad(y + h))
    g.fillStyle(fachada, 1).fillRect(x, y + h * 0.3, w, h * 0.7)
    g.lineStyle(3, 0x1c2833, 1).strokeRect(x, y + h * 0.3, w, h * 0.7)
    g.fillStyle(techo, 1).fillTriangle(x - 10, y + h * 0.3, x + w + 10, y + h * 0.3, x + w / 2, y)
    g.lineStyle(3, 0x1c2833, 1).strokeTriangle(x - 10, y + h * 0.3, x + w + 10, y + h * 0.3, x + w / 2, y)
    g.fillStyle(0x6e4b2a, 1).fillRect(x + w / 2 - 16, y + h - 48, 32, 48)
    const columnas = Math.max(1, Math.floor(nVentanas / 2))
    const filas = nVentanas > 2 ? 2 : 1
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        const vx = x + ((c + 0.5) * w) / columnas
        const vy = y + h * 0.42 + f * 34
        if (Math.abs(vx - (x + w / 2)) < 30 && f === filas - 1 && filas > 1) continue
        const ventana = this.add
          .rectangle(vx, vy, 24, 22, 0x5d6d7e)
          .setStrokeStyle(2, 0x1c2833)
          .setDepth(profundidad(y + h) + 0.01)
        this.ventanas.push(ventana)
      }
    }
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
        this.destino = new Phaser.Math.Vector2(x, y)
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

  private encenderVentanas(duracion: number) {
    this.ventanas.forEach((v, i) => {
      if (duracion === 0) {
        v.setFillStyle(0xffe082)
        return
      }
      this.time.delayedCall(i * 60, () => v.setFillStyle(0xffe082))
    })
  }

  private encenderFaro() {
    if (this.faroEncendido) return
    this.faroEncendido = true
    this.faro.setTexture('faro-ciudad-encendido')
    this.encenderVentanas(1)
    this.indicadorCeleste.setVisible(true)
    EventBus.emit('faro-encendido', 'vinculos')
  }
}
