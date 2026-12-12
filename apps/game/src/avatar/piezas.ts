// Medidas de las piezas del personaje ilustrado (generadas al recortar los dibujos).
// ancla = centro inferior de los lentes; gafas = ancho de los cristales; ref = color original de cada zona.
// gorra y audífonos: ajustados a cada cabeza (audífonos sobre las orejas, gorra sobre la frente).
export const PIEZAS = {
  altoReferencia: 453.9,
  cuerpos: {
    a: {
      tamano: [164, 352],
      ancla: [96.6, -21.6],
      gafas: 79.6,
      ref: { piel: [193, 113, 74], ropa: [36, 119, 185] },
    },
    b: {
      tamano: [163, 324],
      ancla: [72.0, -23.6],
      gafas: 81.6,
      ref: { piel: [199, 117, 77], ropa: [35, 118, 186] },
    },
    silla: {
      tamano: [290, 315],
      ancla: [152.4, -21.6],
      gafas: 79.2,
      ref: { piel: [200, 117, 77], ropa: [37, 118, 184] },
    },
  },
  cabezas: {
    lacio: {
      tamano: [167, 236],
      ancla: [108.6, 100.4],
      gafas: 79.6,
      ref: { piel: [204, 122, 78], cabello: [70, 36, 21] },
      gorra: { x: 16.6, y: -14.8, ancho: 148.8, alto: 86.6 },
      audifonos: { x: 25.1, y: -12.0, ancho: 164.4, alto: 122.5 },
    },
    rizado: {
      tamano: [150, 216],
      ancla: [62.8, 124.4],
      gafas: 81.6,
      ref: { piel: [211, 129, 84], cabello: [65, 34, 19] },
      gorra: { x: -36.2, y: 2.7, ancho: 159.6, alto: 92.9 },
      audifonos: { x: -25.1, y: -2.9, ancho: 173.1, alto: 140.9 },
    },
    corto: {
      tamano: [128, 193],
      ancla: [52.0, 103.2],
      gafas: 79.2,
      ref: { piel: [210, 126, 82], cabello: [67, 34, 19] },
      gorra: { x: -39.6, y: -11.4, ancho: 148.0, alto: 86.2 },
      audifonos: { x: -31.1, y: -10.6, ancho: 163.6, alto: 124.3 },
    },
    rizada: {
      tamano: [176, 220],
      ancla: [106.4, 102.0],
      gafas: 75.2,
      ref: { piel: [200, 119, 76], cabello: [57, 30, 19] },
      gorra: { x: 15.2, y: -10.2, ancho: 147.1, alto: 85.7 },
      audifonos: { x: 25.4, y: -7.9, ancho: 159.5, alto: 120.4 },
    },
    mono: {
      tamano: [138, 219],
      ancla: [89.6, 129.6],
      gafas: 74.4,
      ref: { piel: [202, 123, 81], cabello: [62, 33, 20] },
      gorra: { x: 3.6, y: 17.5, ancho: 139.0, alto: 80.9 },
      audifonos: { x: 11.5, y: 24.6, ancho: 153.7, alto: 114.5 },
    },
    rapado: {
      tamano: [129, 188],
      ancla: [52.6, 93.6],
      gafas: 81.2,
      ref: { piel: [206, 125, 81], cabello: [86, 47, 31] },
      gorra: { x: -41.3, y: -23.9, ancho: 151.7, alto: 88.3 },
      audifonos: { x: -32.6, y: -11.0, ancho: 167.7, alto: 112.2 },
    },
  },
  gorra: [146, 85],
  audifonos: [187, 146],
} as const
