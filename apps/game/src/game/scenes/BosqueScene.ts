import * as Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { avatarSvg, svgADataUri } from '../../avatar/dibujo'
import { IMAGENES } from '../../avatar/ilustrado'
import type { AvatarIlustrado } from '../../avatar/ilustrado'
import { faroPequenoSvg, personaSvg } from '../arte/barca'
import { BARCA, vestirBarca } from '../arte/barcaIlustrada'
import { velaActual } from '../estado'
import type { Avatar } from '../../avatar/tipos'
import type { Partida, Posicion } from '../../partida/tipos'

// ======================================================
//  Acto IV — Bosque del Pulso
//  El jugador camina por el bosque: embarcadero (Yaya), faro sobre la roca,
//  y cuatro estaciones con su guardián: descanso, calma, pantallas y fogata.
//  El compañero llega sin energía y la recupera con cada estación.
//  Dibujos provisionales: se reemplazarán por la ilustración del bosque.
// ======================================================

export const BOSQUE = { ancho: 2190, alto: 1232 }
export const MUNDO_BOSQUE = 30 // marca de las posiciones guardadas en esta región

const VELOCIDAD = 320
const AVISO_POSICION_MS = 5000
const RESOLUCION = 2
const ALTO_JUGADOR = 150
const ALTO_PERSONA = 140
const ALTO_ECO = 170
const ALTO_COMPANERO = { gota: 70, chispa: 85, pluma: 75, coral: 52 } as const
const ES_TACTIL = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const RIO = 1070 // más abajo de esta línea corre el río

const profundidad = (y: number) => 10 + y / 10
const PROF_ETIQUETA = 300
const PROF_AVISO = 320

const LUGARES = {
  inicio: { x: 300, y: 1010 }, // en el embarcadero, al llegar
  muelle: { x: 300, y: 1050 },
  faro: { x: 1095, y: 200 },
  puertaFaro: { x: 1095, y: 380 },
  eco: { x: 1300, y: 560 },
  descanso: { x: 400, y: 430 },
  cascada: { x: 1880, y: 380 },
  sendero: { x: 900, y: 760 },
  fogata: { x: 1800, y: 900 },
}

// Guardianes del bosque. `estacion` = el tema de su reto.
const PERSONAS = [
  { id: 'yaya', nombre: 'Yaya', x: 480, y: 990, ropa: '#6e8b3d', piel: '#a0522d', pelo: '#5d5d5d', estacion: null },
  { id: 'lucio', nombre: 'Don Lucio', x: 470, y: 470, ropa: '#2e4053', piel: '#c68a5e', pelo: '#d5d8dc', estacion: 'sueno' },
  { id: 'marisol', nombre: 'Marisol', x: 1720, y: 470, ropa: '#48c9b0', piel: '#8d5524', pelo: '#1c1c1c', estacion: 'calma' },
  { id: 'joel', nombre: 'Joel', x: 960, y: 790, ropa: '#e74c3c', piel: '#e0ac69', pelo: '#2c1a0e', estacion: 'pantallas' },
  { id: 'rafa', nombre: 'Rafa', x: 1660, y: 920, ropa: '#f39c12', piel: '#a0522d', pelo: '#111111', estacion: 'sustancias' },
] as const

// Claros donde no crecen árboles (para que se pueda caminar y ver a cada guardián)
const CLAROS = [
  new Phaser.Geom.Circle(LUGARES.inicio.x + 120, LUGARES.inicio.y - 40, 230),
  new Phaser.Geom.Circle(LUGARES.descanso.x, LUGARES.descanso.y + 30, 210),
  new Phaser.Geom.Circle(LUGARES.cascada.x - 120, LUGARES.cascada.y + 60, 220),
  new Phaser.Geom.Circle(LUGARES.sendero.x, LUGARES.sendero.y, 200),
  new Phaser.Geom.Circle(LUGARES.fogata.x - 100, LUGARES.fogata.y, 210),
  new Phaser.Geom.Circle(LUGARES.faro.x, LUGARES.faro.y + 160, 220),
  new Phaser.Geom.Circle(LUGARES.eco.x, LUGARES.eco.y, 170),
]
// Caminos entre los claros (franjas sin árboles)
const CAMINOS: [number, number, number, number][] = [
  [LUGARES.inicio.x, LUGARES.inicio.y, LUGARES.sendero.x, LUGARES.sendero.y],
  [LUGARES.sendero.x, LUGARES.sendero.y, LUGARES.eco.x, LUGARES.eco.y],
  [LUGARES.eco.x, LUGARES.eco.y, LUGARES.faro.x, LUGARES.faro.y + 170],
  [LUGARES.sendero.x, LUGARES.sendero.y, LUGARES.descanso.x, LUGARES.descanso.y],
  [LUGARES.eco.x, LUGARES.eco.y, LUGARES.cascada.x - 120, LUGARES.cascada.y + 60],
  [LUGARES.eco.x, LUGARES.eco.y, LUGARES.fogata.x - 100, LUGARES.fogata.y],
  [LUGARES.sendero.x, LUGARES.sendero.y, LUGARES.fogata.x - 100, LUGARES.fogata.y],
]
const ANCHO_CAMINO = 70

function cercaDeUnCamino(x: number, y: number, margen: number) {
  return CAMINOS.some(([x1, y1, x2, y2]) => {
    // Distancia del punto al segmento del camino
    const t = Phaser.Math.Clamp(((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2), 0, 1)
    return Phaser.Math.Distance.Between(x, y, x1 + t * (x2 - x1), y1 + t * (y2 - y1)) < margen
  })
}

// Árboles: se colocan siempre igual (semilla fija), fuera de claros y caminos
const ARBOLES: { x: number; y: number; r: number }[] = (() => {
  const azar = new Phaser.Math.RandomDataGenerator(['bosque-del-pulso'])
  const lista: { x: number; y: number; r: number }[] = []
  for (let intento = 0; lista.length < 70 && intento < 3000; intento++) {
    const x = azar.between(40, BOSQUE.ancho - 40)
    const y = azar.between(90, RIO - 40)
    if (CLAROS.some((c) => Phaser.Geom.Circle.Contains(c, x, y))) continue
    if (cercaDeUnCamino(x, y, ANCHO_CAMINO + 40)) continue
    if (lista.some((a) => Phaser.Math.Distance.Between(a.x, a.y, x, y) < 95)) continue
    lista.push({ x, y, r: azar.between(55, 80) })
  }
  return lista
})()

// Obstáculos: troncos de los árboles, la roca del faro, el estanque y la fogata
const ROCA_FARO = new Phaser.Geom.Ellipse(LUGARES.faro.x, LUGARES.faro.y + 40, 300, 190)
const ESTANQUE = new Phaser.Geom.Ellipse(LUGARES.cascada.x, LUGARES.cascada.y - 20, 240, 140)
const FUEGO = new Phaser.Geom.Circle(LUGARES.fogata.x, LUGARES.fogata.y, 45)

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

export class BosqueScene extends Phaser.Scene {
  private jugador!: Phaser.GameObjects.Image
  private companero!: Phaser.GameObjects.Image
  private companeroEnSuelo = false
  private barca!: Phaser.GameObjects.Image
  private resplandor!: Phaser.GameObjects.Rectangle
  private barraEnergia!: Phaser.GameObjects.Graphics
  private eco: Phaser.GameObjects.Image | null = null
  private indicadorYaya!: Phaser.GameObjects.Text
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
    super('BosqueScene')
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
    svg('faro-bosque-apagado', faroPequenoSvg(false))
    svg('faro-bosque-encendido', faroPequenoSvg(true))
    for (const p of PERSONAS) svg(`guardian-${p.id}`, personaSvg(p.ropa, p.piel, p.pelo))
  }

  create() {
    const partida = this.registry.get('partida') as Partida
    const avatar = this.registry.get('avatar') as Avatar
    const avatarImagen = this.registry.get('avatarImagen') as HTMLImageElement | null
    if (avatarImagen && !this.textures.exists('avatar')) this.textures.addImage('avatar', avatarImagen)
    this.resueltos = (this.registry.get('resueltos') as string[]) ?? []
    this.faroEncendido = partida.faros.includes('pulso')
    this.interactivos = []
    this.burbujas.clear()
    this.eco = null

    const camara = this.cameras.main
    camara.setBounds(0, 0, BOSQUE.ancho, BOSQUE.alto)

    this.dibujarBosque()

    // --- Faro sobre la roca ---
    const faro = this.add
      .image(LUGARES.faro.x, LUGARES.faro.y - 20, this.faroEncendido ? 'faro-bosque-encendido' : 'faro-bosque-apagado')
      .setScale(0.75)
      .setDepth(profundidad(LUGARES.faro.y + 120))
    this.agregarInteractivo('faro', 'faro_pulso', faro, 150, false, LUGARES.puertaFaro.x, LUGARES.puertaFaro.y)
    this.etiqueta(LUGARES.faro.x, 40, 'Faro del Pulso', 18)

    // Un velo verde oscuro: el bosque "apagado" se ilumina al encender el faro
    this.resplandor = this.add
      .rectangle(0, 0, BOSQUE.ancho, BOSQUE.alto, 0x0b2a1f, this.faroEncendido ? 0 : 0.25)
      .setOrigin(0)
      .setDepth(PROF_ETIQUETA - 2)

    // --- Personas ---
    for (const p of PERSONAS) {
      const figura = this.add.image(p.x, p.y, `guardian-${p.id}`).setOrigin(0.5, 1)
      figura.setScale(ALTO_PERSONA / figura.height).setDepth(profundidad(p.y))
      this.add.text(p.x, p.y + 4, p.nombre, this.estiloEtiqueta(15)).setOrigin(0.5, 0).setDepth(PROF_ETIQUETA)
      this.agregarInteractivo(p.id, p.id, figura, 120, false, p.x, p.y - 40)
      if (p.estacion && !this.resueltos.includes(`estacion:${p.estacion}`)) {
        // Una burbuja de "…" sobre los guardianes cuyo reto falta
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
        this.burbujas.set(p.estacion, [burbuja])
      }
    }
    const yaya = PERSONAS[0]
    this.indicadorYaya = this.add
      .text(yaya.x, yaya.y - ALTO_PERSONA - 24, '!', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffd54f',
        stroke: '#1c2833',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(PROF_AVISO)
      .setVisible(this.yayaEspera())
    this.tweens.add({ targets: this.indicadorYaya, y: this.indicadorYaya.y - 8, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    // --- Muelle y barca ---
    this.barca = this.add.image(LUGARES.muelle.x + 150, RIO + 60, 'barca').setScale(0.45).setDepth(profundidad(RIO + 60))
    void vestirBarca(this, this.barca, velaActual())
    this.tweens.add({ targets: this.barca, angle: 2, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('muelle', 'muelle_pulso', this.barca, 170, false, LUGARES.muelle.x, LUGARES.muelle.y)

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
    this.barraEnergia = this.add.graphics().setDepth(PROF_ETIQUETA)
    this.actualizarEnergia()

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
      .text(24, 20, 'Bosque del Pulso', {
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
      const y = Math.min(p.worldY, RIO - 5)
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

    EventBus.emit('escena-lista', 'pulso')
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
    this.dibujarEnergia()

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
        const posicion: Posicion = { x: Math.round(this.jugador.x), y: Math.round(this.jugador.y), mundo: MUNDO_BOSQUE }
        EventBus.emit('posicion', posicion)
      }
    }
  }

  // ¿Se puede caminar aquí? (los pies del jugador: fuera del mar, de los edificios y de la fuente)
  private libre(x: number, y: number) {
    if (x < 40 || y < 70 || x > BOSQUE.ancho - 40 || y > RIO) return false
    if (ROCA_FARO.contains(x, y) || ESTANQUE.contains(x, y) || FUEGO.contains(x, y)) return false
    // Los troncos estorban; las copas no (se puede pasar "por debajo")
    return ARBOLES.every((a) => Phaser.Math.Distance.Between(x, y, a.x, a.y) > 30)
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
    if (!guardada || guardada.mundo !== MUNDO_BOSQUE) return LUGARES.inicio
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
        const y = Math.min(interactivo.y + 40, RIO - 5)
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
    if (i.id === 'yaya') this.indicadorYaya.setVisible(false)
    this.avisoInteractuar.setVisible(false)
    EventBus.emit('hablar', i.nudo)
  }

  private marcarDestino(x: number, y: number) {
    const anillo = this.add.circle(x, y, 14).setStrokeStyle(3, 0xffffff, 0.9).setDepth(PROF_AVISO)
    this.tweens.add({ targets: anillo, scale: 2, alpha: 0, duration: 500, onComplete: () => anillo.destroy() })
  }

  private yayaEspera() {
    return !this.resueltos.includes('yaya') || (this.faroEncendido && !this.resueltos.includes('yaya-despedida'))
  }

  private estacionesHechas() {
    return ['sueno', 'calma', 'pantallas', 'sustancias'].filter((e) => this.resueltos.includes(`estacion:${e}`)).length
  }

  // El Eco aparece en el centro del bosque cuando ya se pasó por tres estaciones
  private actualizarEco() {
    if (this.eco || this.resueltos.includes('eco-pulso') || this.faroEncendido || this.estacionesHechas() < 3) return
    const { x, y } = LUGARES.eco
    this.eco = this.add.image(x, y, 'eco').setDepth(profundidad(y)).setAlpha(0)
    this.eco.setScale(ALTO_ECO / this.eco.height)
    this.tweens.add({ targets: this.eco, alpha: 0.85, duration: 1200 })
    this.tweens.add({ targets: this.eco, y: y - 8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.agregarInteractivo('eco', 'eco_pulso', this.eco, 140, true, x, y + 60)
  }

  // Energía del compañero: una barrita de cuatro segmentos y su color (gris si está cansado)
  private actualizarEnergia() {
    const n = this.estacionesHechas()
    const gris = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0x8a8a8a),
      Phaser.Display.Color.ValueToColor(0xffffff),
      4,
      n
    )
    this.companero.setTint(Phaser.Display.Color.GetColor(gris.r, gris.g, gris.b))
    this.dibujarEnergia()
  }

  private dibujarEnergia() {
    const n = this.estacionesHechas()
    const g = this.barraEnergia.clear()
    if (n >= 4) return
    const x = this.companero.x - 34
    const y = this.companero.y - this.companero.displayHeight / 2 - 18
    g.fillStyle(0x1c2833, 0.8).fillRoundedRect(x - 3, y - 3, 74, 14, 4)
    for (let i = 0; i < 4; i++) g.fillStyle(i < n ? 0x58d68d : 0x566573, 1).fillRect(x + i * 17, y, 15, 8)
  }

  private resolver(id: string) {
    this.resueltos.push(id)
    if (id.startsWith('estacion:')) {
      for (const burbuja of this.burbujas.get(id.slice(9)) ?? []) {
        this.tweens.killTweensOf(burbuja)
        this.tweens.add({ targets: burbuja, alpha: 0, scale: 1.6, duration: 600, onComplete: () => burbuja.destroy() })
      }
      this.burbujas.delete(id.slice(9))
      this.actualizarEnergia()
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
    const faro = this.interactivos.find((i) => i.id === 'faro')?.visual as Phaser.GameObjects.Image | undefined
    faro?.setTexture('faro-bosque-encendido')
    // El bosque se aclara: se va el velo oscuro
    this.tweens.add({ targets: this.resplandor, fillAlpha: 0, duration: 2000, ease: 'Sine.easeInOut' })
    this.indicadorYaya.setVisible(true)
    EventBus.emit('faro-encendido', 'pulso')
  }

  // ---------------- Dibujo provisional del bosque ----------------
  private dibujarBosque() {
    const g = this.add.graphics().setDepth(0)
    g.fillStyle(0x3e7b3a, 1).fillRect(0, 0, BOSQUE.ancho, BOSQUE.alto)
    // Caminos de tierra y claros
    g.lineStyle(ANCHO_CAMINO, 0xa1825a, 1)
    for (const [x1, y1, x2, y2] of CAMINOS) g.lineBetween(x1, y1, x2, y2)
    for (const c of CLAROS) g.fillStyle(0x6aa84f, 1).fillCircle(c.x, c.y, c.radius * 0.8)
    // Río y embarcadero
    g.fillStyle(0x2e86c1, 1).fillRect(0, RIO + 20, BOSQUE.ancho, BOSQUE.alto - RIO)
    g.lineStyle(3, 0xffffff, 0.25)
    for (let x = 30; x < BOSQUE.ancho; x += 140) g.lineBetween(x, RIO + 70, x + 60, RIO + 70)
    g.fillStyle(0x8b5a2b, 1).fillRect(LUGARES.muelle.x - 60, RIO - 20, 120, 150)
    // Roca del faro, cascada con su estanque y fogata
    g.fillStyle(0x7f8c8d, 1).fillEllipse(ROCA_FARO.x, ROCA_FARO.y, ROCA_FARO.width, ROCA_FARO.height)
    g.fillStyle(0xbdc3c7, 1).fillRect(LUGARES.cascada.x - 30, 70, 60, LUGARES.cascada.y - 90)
    g.fillStyle(0x5dade2, 1).fillEllipse(ESTANQUE.x, ESTANQUE.y, ESTANQUE.width, ESTANQUE.height)
    g.fillStyle(0x6e2c00, 1).fillCircle(FUEGO.x, FUEGO.y, 40)
    g.fillStyle(0xf39c12, 1).fillTriangle(FUEGO.x - 26, FUEGO.y + 10, FUEGO.x + 26, FUEGO.y + 10, FUEGO.x, FUEGO.y - 50)
    g.fillStyle(0xf7dc6f, 1).fillTriangle(FUEGO.x - 13, FUEGO.y + 10, FUEGO.x + 13, FUEGO.y + 10, FUEGO.x, FUEGO.y - 24)
    // Hamaca del claro del descanso
    g.lineStyle(4, 0x5d4037, 1).lineBetween(LUGARES.descanso.x - 110, LUGARES.descanso.y - 40, LUGARES.descanso.x + 10, LUGARES.descanso.y - 20)
    // Árboles (cada uno con su profundidad, para pasar por delante o por detrás)
    for (const a of ARBOLES) {
      const t = this.add.graphics().setDepth(profundidad(a.y))
      t.fillStyle(0x5d4037, 1).fillRect(a.x - 9, a.y - 40, 18, 44)
      t.fillStyle(0x1e5631, 1).fillCircle(a.x, a.y - a.r - 20, a.r)
      t.fillStyle(0x2e7d32, 1).fillCircle(a.x - a.r * 0.3, a.y - a.r - 32, a.r * 0.6)
    }
    this.etiqueta(LUGARES.descanso.x, LUGARES.descanso.y - 200, 'Claro del Descanso', 20)
    this.etiqueta(LUGARES.cascada.x - 120, LUGARES.cascada.y + 240, 'Cascada de la Calma', 20)
    this.etiqueta(LUGARES.sendero.x, LUGARES.sendero.y + 150, 'Sendero de las Pantallas', 20)
    this.etiqueta(LUGARES.fogata.x - 100, LUGARES.fogata.y + 140, 'La Fogata', 20)
  }
}
