// Mapa de lo caminable de una escena (a partir de una imagen en blanco y negro)
// y búsqueda de rutas (A*) para que el personaje siga los senderos al tocar un destino.

export interface Punto {
  x: number
  y: number
}

export class MapaCaminable {
  private readonly ancho: number
  private readonly alto: number
  private readonly celdas: Uint8Array
  private readonly escala: number

  // `imagen`: blanco = se puede caminar. `escala`: píxeles del mundo por píxel de la imagen.
  constructor(imagen: HTMLImageElement | HTMLCanvasElement, escala: number) {
    this.escala = escala
    this.ancho = imagen.width
    this.alto = imagen.height
    const lienzo = document.createElement('canvas')
    lienzo.width = this.ancho
    lienzo.height = this.alto
    const ctx = lienzo.getContext('2d')!
    ctx.drawImage(imagen, 0, 0)
    const datos = ctx.getImageData(0, 0, this.ancho, this.alto).data
    this.celdas = new Uint8Array(this.ancho * this.alto)
    for (let i = 0; i < this.celdas.length; i++) this.celdas[i] = datos[i * 4] > 127 ? 1 : 0
  }

  private celda(x: number, y: number) {
    const cx = Math.floor(x / this.escala)
    const cy = Math.floor(y / this.escala)
    if (cx < 0 || cy < 0 || cx >= this.ancho || cy >= this.alto) return -1
    return cy * this.ancho + cx
  }

  libre(x: number, y: number) {
    const i = this.celda(x, y)
    return i >= 0 && this.celdas[i] === 1
  }

  // La celda caminable más cercana (búsqueda en anillos), por si se tocó fuera del sendero
  private masCercana(i: number) {
    if (this.celdas[i] === 1) return i
    const cx = i % this.ancho
    const cy = Math.floor(i / this.ancho)
    for (let r = 1; r < 60; r++) {
      let mejor = -1
      let menor = Infinity
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue
          const x = cx + dx
          const y = cy + dy
          if (x < 0 || y < 0 || x >= this.ancho || y >= this.alto) continue
          const j = y * this.ancho + x
          const d = dx * dx + dy * dy
          if (this.celdas[j] === 1 && d < menor) {
            menor = d
            mejor = j
          }
        }
      }
      if (mejor >= 0) return mejor
    }
    return -1
  }

  // ¿Se puede ir en línea recta de a a b sin salir del camino?
  private lineaLibre(a: Punto, b: Punto) {
    const pasos = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (this.escala * 0.75))
    for (let k = 1; k <= pasos; k++) {
      const t = k / pasos
      if (!this.libre(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false
    }
    return true
  }

  // Ruta de puntos (sin incluir el origen) desde `desde` hasta `hasta`, o null si no hay camino
  ruta(desde: Punto, hasta: Punto): Punto[] | null {
    const inicio = this.masCercana(this.celda(desde.x, desde.y))
    const fin = this.masCercana(this.celda(hasta.x, hasta.y))
    if (inicio < 0 || fin < 0) return null
    const finX = fin % this.ancho
    const finY = Math.floor(fin / this.ancho)
    const total = this.ancho * this.alto
    const costo = new Float32Array(total).fill(Infinity)
    const previo = new Int32Array(total).fill(-1)
    const cerrado = new Uint8Array(total)
    // Montículo binario de [prioridad, índice]
    const monticulo: [number, number][] = []
    const meter = (p: number, i: number) => {
      monticulo.push([p, i])
      let k = monticulo.length - 1
      while (k > 0) {
        const padre = (k - 1) >> 1
        if (monticulo[padre][0] <= monticulo[k][0]) break
        ;[monticulo[padre], monticulo[k]] = [monticulo[k], monticulo[padre]]
        k = padre
      }
    }
    const sacar = () => {
      const arriba = monticulo[0]
      const ultimo = monticulo.pop()!
      if (monticulo.length) {
        monticulo[0] = ultimo
        let k = 0
        for (;;) {
          const a = 2 * k + 1
          const b = a + 1
          let m = k
          if (a < monticulo.length && monticulo[a][0] < monticulo[m][0]) m = a
          if (b < monticulo.length && monticulo[b][0] < monticulo[m][0]) m = b
          if (m === k) break
          ;[monticulo[m], monticulo[k]] = [monticulo[k], monticulo[m]]
          k = m
        }
      }
      return arriba[1]
    }
    const h = (i: number) => Math.hypot((i % this.ancho) - finX, Math.floor(i / this.ancho) - finY)
    costo[inicio] = 0
    meter(h(inicio), inicio)
    const vecinos = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ]
    let encontrado = false
    while (monticulo.length) {
      const i = sacar()
      if (cerrado[i]) continue
      if (i === fin) {
        encontrado = true
        break
      }
      cerrado[i] = 1
      const x = i % this.ancho
      const y = Math.floor(i / this.ancho)
      for (const [dx, dy, c] of vecinos) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= this.ancho || ny >= this.alto) continue
        const j = ny * this.ancho + nx
        if (!this.celdas[j] || cerrado[j]) continue
        const nuevo = costo[i] + c
        if (nuevo < costo[j]) {
          costo[j] = nuevo
          previo[j] = i
          meter(nuevo + h(j), j)
        }
      }
    }
    if (!encontrado) return null

    // De celdas a puntos del mundo (centro de cada celda), y se acorta en línea recta donde se pueda
    const celdas: Punto[] = []
    for (let i = fin; i !== -1; i = previo[i]) {
      celdas.push({ x: ((i % this.ancho) + 0.5) * this.escala, y: (Math.floor(i / this.ancho) + 0.5) * this.escala })
    }
    celdas.reverse()
    const final = this.libre(hasta.x, hasta.y) ? hasta : celdas[celdas.length - 1]
    celdas[celdas.length - 1] = final
    const suave: Punto[] = []
    let actual: Punto = desde
    let k = 0
    while (k < celdas.length - 1) {
      let lejos = k + 1
      while (lejos < celdas.length - 1 && this.lineaLibre(actual, celdas[lejos + 1])) lejos++
      suave.push(celdas[lejos])
      actual = celdas[lejos]
      k = lejos
    }
    if (!suave.length) suave.push(final)
    return suave
  }
}
