import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { MapaCaminable } from '../arte/rutas'
import { fondoExtendido, limitarCamara } from '../arte/fondoExtendido'
import type { Punto } from '../arte/rutas'
import { BARCA, vestirBarca } from '../arte/barcaIlustrada'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto VII — Puerto del Mañana
//  Un astillero al amanecer: el malecón con el barco a medio construir (Aurora, la
//  guía), cuatro muelles (Visión, Metas, Vientos y Oportunidades) y el último faro,
//  al final del rompeolas. Cada muelle añade una pieza al barco del joven.
// ======================================================

export const MANANA = { ancho: 2555, alto: 1095 }
export const MUNDO_MANANA = 60 // marca de las posiciones guardadas en esta región

const VELOCIDAD = 320
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_JUGADOR = 150
const ALTO_PERSONA = 140
const ALTO_ECO = 170
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 52 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const FONDO_APAGADO = '/fondos/manana-apagado.jpg'
const FONDO_ENCENDIDO = '/fondos/manana-encendido.jpg'
// Máscara de lo caminable (blanco = se puede caminar), a un cuarto del tamaño del mundo
const MASCARA = '/fondos/manana-caminable.png'
const ESCALA_MASCARA = 4

const profundidad = (y: number) => 10 + y / 10
const PROF_ETIQUETA = 300
const PROF_AVISO = 320

const LUGARES = {
  inicio: { x: 520, y: 955 }, // en el embarcadero de llegada
  muelle: { x: 600, y: 975 },
  faro: { x: 2117, y: 250 },
  puertaFaro: { x: 2117, y: 395 },
  eco: { x: 1960, y: 700 }, // en el camino hacia el rompeolas
}

// Gente del puerto. `muelle` = el tema de su reto (null = la guía).
const PERSONAS = [
  { id: 'aurora', nombre: 'Capitana Aurora', x: 1090, y: 830, muelle: null, alto: ALTO_PERSONA },
  { id: 'leandro', nombre: 'Leandro', x: 500, y: 510, muelle: 'vision', alto: ALTO_PERSONA },
  { id: 'isabel', nombre: 'Doña Isabel', x: 748, y: 510, muelle: 'metas', alto: ALTO_PERSONA },
  { id: 'gabo', nombre: 'Gabo', x: 1706, y: 510, muelle: 'vientos', alto: ALTO_PERSONA },
  { id: 'yeni', nombre: 'Yeni', x: 1942, y: 510, muelle: 'oportunidades', alto: ALTO_PERSONA },
] as const

// El barco del astillero: la quilla está desde el principio; cada muelle añade una pieza.
// Todas las capas tienen el mismo lienzo (1000 × 900) y se apilan en el mismo punto.
// El casco tapa la quilla: cuando aparece, la quilla se retira.
const BARCO = { x: 1290, y: 805, escala: 0.58 }
const PIEZAS: Record<string, string> = { vision: 'vela', metas: 'casco', vientos: 'timon', oportunidades: 'brujula' }
const ORDEN_CAPAS = ['quilla', 'casco', 'vela', 'timon', 'brujula']

// Si ya usó la barca del puerto después de la ceremonia, el "!" no vuelve a salir
const CLAVE_BARCA = 'horizonte:barca-puerto-vista'
function barcaVista() {
  try {
    return localStorage.getItem(CLAVE_BARCA) === '1'
  } catch {
    return false
  }
}
function marcarBarcaVista() {
  try {
    localStorage.setItem(CLAVE_BARCA, '1')
  } catch {
    // sin almacenamiento: no pasa nada
  }
}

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

export class MananaScene extends Phaser.Scene {
  private jugador!: Phaser.GameObjects.Image
  private companero!: Phaser.GameObjects.Image
  private companeroEnSuelo = false
  private barca!: Phaser.GameObjects.Image
  private fondoEncendido!: Phaser.GameObjects.Container
  private mapa!: MapaCaminable
  private ruta: Punto[] = [] // puntos que faltan para llegar a donde se tocó
  private eco: Phaser.GameObjects.Image | null = null
  private indicadorGuia!: Phaser.GameObjects.Text
  private indicadorBarca!: Phaser.GameObjects.Text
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
  private piezas = new Map<string, Phaser.GameObjects.Image>()

  constructor() {
    super('MananaScene')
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
    this.load.image('manana-apagado', FONDO_APAGADO)
    this.load.image('manana-encendido', FONDO_ENCENDIDO)
    if (!this.textures.exists('manana-caminable')) this.load.image('manana-caminable', MASCARA)
    for (const p of PERSONAS) {
      if (!this.textures.exists(`puerto-${p.id}`)) this.load.image(`puerto-${p.id}`, `/personajes/puerto-${p.id}.webp`)
    }
    for (const capa of ORDEN_CAPAS) {
      if (!this.textures.exists(`barco-${capa}`)) this.load.image(`barco-${capa}`, `/personajes/barco-${capa}.png`)
    }
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('manana')
    this.piezas.clear()
    this.interactivos = []
    this.burbujas.clear()
    this.eco = null

    this.mapa = new MapaCaminable(this.textures.get('manana-caminable').getSourceImage() as HTMLImageElement, ESCALA_MASCARA)
    this.ruta = []

    const camara = this.cameras.main
    const fijarEnPantalla = limitarCamara(this, MANANA.ancho, MANANA.alto)

    // Fondo apagado y, encima, el encendido (aparece al encender el faro)
    fondoExtendido(this, 'manana-apagado', MANANA.ancho, MANANA.alto).setDepth(0)
    this.fondoEncendido = fondoExtendido(this, 'manana-encendido', MANANA.ancho, MANANA.alto)
      .setDepth(0.5)
      .setAlpha(this.faroEncendido ? 1 : 0)
    this.etiqueta(410, 575, 'Muelle de la\nVisión', 18)
    this.etiqueta(678, 575, 'Muelle de\nlas Metas', 18)
    this.etiqueta(1759, 575, 'Muelle de\nlos Vientos', 18)
    this.etiqueta(2027, 575, 'Muelle de las\nOportunidades', 18)
    this.etiqueta(1290, 885, 'Astillero', 20)

    // --- El barco en la rampa ---
    ORDEN_CAPAS.forEach((capa, i) => {
      const pieza = this.add
        .image(BARCO.x, BARCO.y, `barco-${capa}`)
        .setOrigin(0.5, 1)
        .setScale(BARCO.escala)
        .setDepth(profundidad(BARCO.y - 80) + i * 0.01)
      const muelle = Object.keys(PIEZAS).find((m) => PIEZAS[m] === capa)
      pieza.setVisible(capa === 'quilla' ? !this.resueltos.includes('muelle:metas') : !muelle || this.resueltos.includes(`muelle:${muelle}`))
      this.piezas.set(capa, pieza)
    })

    // --- Faro al final del rompeolas: una zona invisible sobre su dibujo ---
    const torre = this.add.zone(LUGARES.faro.x, LUGARES.faro.y, 110, 300)
    this.agregarInteractivo('faro', 'faro_manana', torre, 160, false, LUGARES.puertaFaro.x, LUGARES.puertaFaro.y)

    // --- Personas ---
    for (const p of PERSONAS) {
      const figura = this.add.image(p.x, p.y, `puerto-${p.id}`).setOrigin(0.5, 1)
      figura.setScale(p.alto / figura.height).setDepth(profundidad(p.y))
      // En los muelles el nombre va sobre la cabeza (a sus pies tapa el muelle); Aurora lo lleva abajo
      if (p.muelle) {
        this.add.text(p.x, p.y - p.alto - 2, p.nombre, this.estiloEtiqueta(15)).setOrigin(0.5, 1).setDepth(PROF_ETIQUETA)
      } else {
        this.add.text(p.x, p.y + 4, p.nombre, this.estiloEtiqueta(15)).setOrigin(0.5, 0).setDepth(PROF_ETIQUETA)
      }
      this.agregarInteractivo(p.id, p.id, figura, 120, false, p.x, p.y - 40)
      if (p.muelle && !this.resueltos.includes(`muelle:${p.muelle}`)) {
        // Una burbuja de "…" sobre quienes todavía tienen algo que contarte
        const burbuja = this.add
          .text(p.x + 26, p.y - p.alto - 38, '…', {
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
        this.burbujas.set(p.muelle, [burbuja])
      }
    }
    const guia = PERSONAS[0]
    this.indicadorGuia = this.add
      .text(guia.x, guia.y - ALTO_PERSONA - 24, '!', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffd54f',
        stroke: '#1c2833',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.guiaEspera())
    this.tweens.add({ targets: this.indicadorGuia, y: this.indicadorGuia.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    // --- Muelle y barca ---
    this.barca = this.add.image(640, 1050, 'barca').setScale(0.45).setDepth(profundidad(1050))
    void vestirBarca(this, this.barca, velaActual())
    this.tweens.add({ targets: this.barca, angle: 2, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('muelle', 'muelle_manana', this.barca, 170, false, LUGARES.muelle.x, LUGARES.muelle.y)
    // Tras la ceremonia, un "!" sobre la barca recuerda que puede llevarle a las otras islas
    this.indicadorBarca = this.add
      .text(LUGARES.muelle.x + 40, LUGARES.muelle.y - 110, '!', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffd54f',
        stroke: '#1c2833',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.resueltos.includes('aurora-despedida') && !barcaVista())
    this.tweens.add({ targets: this.indicadorBarca, y: this.indicadorBarca.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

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
      .text(24, 20, 'Puerto del Mañana', {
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

    EventBus.emit('escena-lista', 'manana')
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
        const posicion: Posicion = { x: Math.round(this.jugador.x), y: Math.round(this.jugador.y), mundo: MUNDO_MANANA }
        EventBus.emit('posicion', posicion)
      }
    }
  }

  // ¿Se puede caminar aquí? Malecón, muelles y rompeolas (según la máscara)
  private libre(x: number, y: number) {
    if (x < 20 || y < 20 || x > MANANA.ancho - 20 || y > MANANA.alto - 20) return false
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

  // Al tocar un destino, el personaje sigue el malecón (ruta calculada con A*)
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
    if (!guardada || guardada.mundo !== MUNDO_MANANA) return LUGARES.inicio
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
      align: 'center',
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
    if (i.id === 'aurora') this.indicadorGuia.setVisible(false)
    if (i.id === 'muelle' && this.indicadorBarca.visible) {
      this.indicadorBarca.setVisible(false)
      marcarBarcaVista()
    }
    this.avisoInteractuar.setVisible(false)
    EventBus.emit('hablar', i.nudo)
  }

  private marcarDestino(x: number, y: number) {
    const anillo = this.add.circle(x, y, 14).setStrokeStyle(3, 0xffffff, 0.9).setDepth(PROF_AVISO)
    this.tweens.add({ targets: anillo, scale: 2, alpha: 0, duration: 500, onComplete: () => anillo.destroy() })
  }

  // Aurora espera: al llegar, con el barco completo y con el faro encendido (la despedida)
  private guiaEspera() {
    if (!this.resueltos.includes('aurora')) return true
    if (this.faroEncendido) return !this.resueltos.includes('aurora-despedida')
    return false
  }

  private muellesHechos() {
    return Object.keys(PIEZAS).filter((m) => this.resueltos.includes(`muelle:${m}`)).length
  }

  // El Eco aparece en el camino al rompeolas cuando el barco ya tiene tres piezas
  private actualizarEco() {
    if (this.eco || this.resueltos.includes('eco-manana') || this.faroEncendido || this.muellesHechos() < 3) return
    const { x, y } = LUGARES.eco
    this.eco = this.add.image(x, y, 'eco').setDepth(profundidad(y)).setAlpha(0)
    this.eco.setScale(ALTO_ECO / this.eco.height)
    this.tweens.add({ targets: this.eco, alpha: 0.85, duration: 1200 })
    this.tweens.add({ targets: this.eco, y: y - 8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('eco', 'eco_manana', this.eco, 140, true, x, y + 40)
  }

  private resolver(id: string) {
    this.resueltos.push(id)
    if (id.startsWith('muelle:')) {
      const muelle = id.slice(7)
      for (const burbuja of this.burbujas.get(muelle) ?? []) {
        this.tweens.killTweensOf(burbuja)
        this.tweens.add({ targets: burbuja, alpha: 0, scale: 1.6, duration: 600, onComplete: () => burbuja.destroy() })
      }
      this.burbujas.delete(muelle)
      this.mostrarPieza(PIEZAS[muelle])
      this.actualizarEco()
    } else if (id === 'aurora-despedida') {
      this.indicadorGuia.setVisible(false)
      if (!barcaVista()) this.indicadorBarca.setVisible(true)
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

  // Una pieza nueva aparece en el barco con un pequeño destello
  private mostrarPieza(capa: string | undefined) {
    const pieza = capa ? this.piezas.get(capa) : undefined
    if (!pieza || pieza.visible) return
    pieza.setVisible(true).setAlpha(0).setScale(BARCO.escala * 1.15)
    this.tweens.add({ targets: pieza, alpha: 1, scale: BARCO.escala, duration: 900, ease: 'Back.easeOut' })
    const quilla = this.piezas.get('quilla')
    if (capa === 'casco' && quilla) {
      this.tweens.add({ targets: quilla, alpha: 0, duration: 900, onComplete: () => quilla.setVisible(false) })
    }
    const destello = this.add.circle(BARCO.x, BARCO.y - 250, 40, 0xfff3b0, 0.8).setDepth(PROF_ETIQUETA - 2)
    this.tweens.add({ targets: destello, scale: 5, alpha: 0, duration: 900, onComplete: () => destello.destroy() })
  }

  private encenderFaro() {
    if (this.faroEncendido) return
    this.faroEncendido = true
    // Sale el sol del todo sobre el puerto
    this.tweens.add({ targets: this.fondoEncendido, alpha: 1, duration: 2000, ease: 'Sine.easeInOut' })
    this.indicadorGuia.setVisible(true)
    EventBus.emit('faro-encendido', 'manana')
  }
}
