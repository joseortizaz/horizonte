import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { MapaCaminable } from '../arte/rutas'
import { fondoExtendido, limitarCamara } from '../arte/fondoExtendido'
import type { Punto } from '../arte/rutas'
import { BARCA, vestirBarca } from '../arte/barcaIlustrada'
import { personaSvg } from '../arte/barca'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto V — Mercado de las Mareas
//  Un puerto con toldos de colores: el puesto de pescado de Doña Perla (guía),
//  cuatro puestos (La Vitrina, La Alcancía, La Esquina y El Cyber) y el faro
//  al final del espigón. Arte provisional dibujado hasta tener las ilustraciones.
// ======================================================

export const MERCADO = { ancho: 2190, alto: 1095 }
export const MUNDO_MERCADO = 40 // marca de las posiciones guardadas en esta región

const VELOCIDAD = 320
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_JUGADOR = 150
const ALTO_PERSONA = 140
const ALTO_ECO = 170
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 52 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const FONDO_APAGADO = '/fondos/mercado-apagado.jpg'
const FONDO_ENCENDIDO = '/fondos/mercado-encendido.jpg'
// Máscara de lo caminable (blanco = se puede caminar), a un cuarto del tamaño del mundo
const MASCARA = '/fondos/mercado-caminable.png'
const ESCALA_MASCARA = 4

const profundidad = (y: number) => 10 + y / 10
const PROF_ETIQUETA = 300
const PROF_AVISO = 320

const LUGARES = {
  inicio: { x: 540, y: 920 }, // en el muelle, al llegar
  muelle: { x: 330, y: 920 },
  faro: { x: 1995, y: 130 },
  puertaFaro: { x: 1990, y: 300 },
  eco: { x: 1060, y: 930 },
}

// Gente del mercado. `puesto` = el tema de su conversación (null = la guía).
// Mientras llegan las ilustraciones, cada persona es una figura sencilla con sus colores.
const PERSONAS = [
  { id: 'perla', nombre: 'Doña Perla', x: 520, y: 830, puesto: null, ropa: '#2980b9', piel: '#a0522d', pelo: '#d5d8dc' },
  { id: 'kiara', nombre: 'Kiara', x: 760, y: 465, puesto: 'vitrina', ropa: '#e84393', piel: '#c68a5e', pelo: '#1c1c1c' },
  { id: 'ramon', nombre: 'Don Ramón', x: 1190, y: 375, puesto: 'alcancia', ropa: '#f39c12', piel: '#8a5530', pelo: '#7f8c8d' },
  { id: 'nando', nombre: 'Nando', x: 1560, y: 625, puesto: 'suerte', ropa: '#27ae60', piel: '#b07447', pelo: '#2c1a0e' },
  { id: 'vale', nombre: 'Vale', x: 1190, y: 805, puesto: 'cyber', ropa: '#8e44ad', piel: '#d49a6a', pelo: '#4a2c17' },
] as const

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

export class MercadoScene extends Phaser.Scene {
  private jugador!: Phaser.GameObjects.Image
  private companero!: Phaser.GameObjects.Image
  private companeroEnSuelo = false
  private barca!: Phaser.GameObjects.Image
  private fondoEncendido!: Phaser.GameObjects.Container
  private mapa!: MapaCaminable
  private ruta: Punto[] = [] // puntos que faltan para llegar a donde se tocó
  private eco: Phaser.GameObjects.Image | null = null
  private indicadorPerla!: Phaser.GameObjects.Text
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
    super('MercadoScene')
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
    this.load.image('mercado-apagado', FONDO_APAGADO)
    this.load.image('mercado-encendido', FONDO_ENCENDIDO)
    if (!this.textures.exists('mercado-caminable')) this.load.image('mercado-caminable', MASCARA)
    for (const p of PERSONAS) svg(`mercader-${p.id}`, personaSvg(p.ropa, p.piel, p.pelo))
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('mareas')
    this.interactivos = []
    this.burbujas.clear()
    this.eco = null

    this.mapa = new MapaCaminable(this.textures.get('mercado-caminable').getSourceImage() as HTMLImageElement, ESCALA_MASCARA)
    this.ruta = []

    const camara = this.cameras.main
    const fijarEnPantalla = limitarCamara(this, MERCADO.ancho, MERCADO.alto)

    // Fondo apagado y, encima, el encendido (aparece al encender el faro)
    fondoExtendido(this, 'mercado-apagado', MERCADO.ancho, MERCADO.alto).setDepth(0)
    this.fondoEncendido = fondoExtendido(this, 'mercado-encendido', MERCADO.ancho, MERCADO.alto)
      .setDepth(0.5)
      .setAlpha(this.faroEncendido ? 1 : 0)
    this.etiqueta(760, 180, 'La Vitrina', 20)
    this.etiqueta(1190, 90, 'La Alcancía', 20)
    this.etiqueta(1560, 330, 'La Esquina', 20)
    this.etiqueta(1190, 520, 'El Cyber', 20)
    this.etiqueta(520, 545, 'Pescadería', 20)

    // --- Faro al final del espigón: una zona invisible sobre su dibujo ---
    const torre = this.add.zone(LUGARES.faro.x, LUGARES.faro.y, 100, 240)
    this.agregarInteractivo('faro', 'faro_mareas', torre, 160, false, LUGARES.puertaFaro.x, LUGARES.puertaFaro.y)

    // --- Personas ---
    for (const p of PERSONAS) {
      const figura = this.add.image(p.x, p.y, `mercader-${p.id}`).setOrigin(0.5, 1)
      figura.setScale(ALTO_PERSONA / figura.height).setDepth(profundidad(p.y))
      this.add.text(p.x, p.y + 4, p.nombre, this.estiloEtiqueta(15)).setOrigin(0.5, 0).setDepth(PROF_ETIQUETA)
      this.agregarInteractivo(p.id, p.id, figura, 120, false, p.x, p.y - 40)
      if (p.puesto && !this.resueltos.includes(`puesto:${p.puesto}`)) {
        // Una burbuja de "…" sobre quienes todavía tienen algo que contarte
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
        this.burbujas.set(p.puesto, [burbuja])
      }
    }
    const perla = PERSONAS[0]
    this.indicadorPerla = this.add
      .text(perla.x, perla.y - ALTO_PERSONA - 24, '!', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffd54f',
        stroke: '#1c2833',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.perlaEspera())
    this.tweens.add({ targets: this.indicadorPerla, y: this.indicadorPerla.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    // --- Muelle y barca ---
    this.barca = this.add.image(LUGARES.muelle.x - 120, 1010, 'barca').setScale(0.45).setDepth(profundidad(1010))
    void vestirBarca(this, this.barca, velaActual())
    this.tweens.add({ targets: this.barca, angle: 2, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('muelle', 'muelle_mareas', this.barca, 170, false, LUGARES.muelle.x, LUGARES.muelle.y)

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
      .text(24, 20, 'Mercado de las Mareas', {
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

    EventBus.emit('escena-lista', 'mareas')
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
        const siguiente = this.ruta.shift()
        this.destino = siguiente ? new Phaser.Math.Vector2(siguiente.x, siguiente.y) : null
        this.mejorDistancia = Infinity
        this.sinAvance = 0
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
        const posicion: Posicion = { x: Math.round(this.jugador.x), y: Math.round(this.jugador.y), mundo: MUNDO_MERCADO }
        EventBus.emit('posicion', posicion)
      }
    }
  }

  // ¿Se puede caminar aquí? Plaza, muelle y espigón (según la máscara)
  private libre(x: number, y: number) {
    if (x < 20 || y < 20 || x > MERCADO.ancho - 20 || y > MERCADO.alto - 20) return false
    return this.mapa.libre(x, y)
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

  // Al tocar un destino, el personaje busca el camino entre los puestos (ruta calculada con A*)
  private fijarDestino(x: number, y: number) {
    this.ruta = this.mapa.ruta({ x: this.jugador.x, y: this.jugador.y }, { x, y }) ?? []
    const primero = this.ruta.shift()
    this.destino = primero ? new Phaser.Math.Vector2(primero.x, primero.y) : null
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
    if (!guardada || guardada.mundo !== MUNDO_MERCADO) return LUGARES.inicio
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
        const y = interactivo.y + 40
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
    if (i.id === 'perla') this.indicadorPerla.setVisible(false)
    this.avisoInteractuar.setVisible(false)
    EventBus.emit('hablar', i.nudo)
  }

  private marcarDestino(x: number, y: number) {
    const anillo = this.add.circle(x, y, 14).setStrokeStyle(3, 0xffffff, 0.9).setDepth(PROF_AVISO)
    this.tweens.add({ targets: anillo, scale: 2, alpha: 0, duration: 500, onComplete: () => anillo.destroy() })
  }

  // Doña Perla espera: al llegar, cuando ya se visitaron los cuatro puestos (la prueba)
  // y cuando el faro está encendido (la despedida)
  private perlaEspera() {
    if (!this.resueltos.includes('perla')) return true
    if (this.faroEncendido) return !this.resueltos.includes('perla-despedida')
    return this.puestosHechos() >= 4 && !this.resueltos.includes('simulacion')
  }

  private puestosHechos() {
    return ['vitrina', 'alcancia', 'suerte', 'cyber'].filter((p) => this.resueltos.includes(`puesto:${p}`)).length
  }

  // El Eco aparece en el muelle cuando ya se visitaron tres puestos
  private actualizarEco() {
    if (this.eco || this.resueltos.includes('eco-mareas') || this.faroEncendido || this.puestosHechos() < 3) return
    const { x, y } = LUGARES.eco
    this.eco = this.add.image(x, y, 'eco').setDepth(profundidad(y)).setAlpha(0)
    this.eco.setScale(ALTO_ECO / this.eco.height)
    this.tweens.add({ targets: this.eco, alpha: 0.85, duration: 1200 })
    this.tweens.add({ targets: this.eco, y: y - 8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('eco', 'eco_mareas', this.eco, 140, true, x, y + 40)
  }

  private resolver(id: string) {
    this.resueltos.push(id)
    if (id.startsWith('puesto:')) {
      for (const burbuja of this.burbujas.get(id.slice(7)) ?? []) {
        this.tweens.killTweensOf(burbuja)
        this.tweens.add({ targets: burbuja, alpha: 0, scale: 1.6, duration: 600, onComplete: () => burbuja.destroy() })
      }
      this.burbujas.delete(id.slice(7))
      this.actualizarEco()
      this.indicadorPerla.setVisible(this.perlaEspera())
    } else if (id === 'simulacion') {
      this.indicadorPerla.setVisible(false)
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
    // Sube la marea y se encienden las luces del mercado
    this.tweens.add({ targets: this.fondoEncendido, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' })
    this.indicadorPerla.setVisible(true)
    EventBus.emit('faro-encendido', 'mareas')
  }
}
