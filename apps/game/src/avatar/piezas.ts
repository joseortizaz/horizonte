// Medidas de las piezas del personaje ilustrado (generadas al recortar los dibujos).
// ancla = centro inferior de los lentes; gafas = ancho de los cristales; ref = color original de cada zona.
// gorra y audífonos (dibujos de frente): ajustados a cada cabeza (audífonos sobre las orejas, gorra sobre la frente).
// Cuerpos: b = varón, h = hembra; silla = silla clásica (varón); -v / -h = varón / hembra.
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
    h: {
      tamano: [158, 318],
      ancla: [71.5, -28.8],
      gafas: 80,
      ref: { piel: [209, 130, 79], ropa: [40, 143, 215] },
    },
    'deportiva-v': {
      tamano: [237, 327],
      ancla: [118.7, -29.3],
      gafas: 80,
      ref: { piel: [198, 128, 77], ropa: [48, 146, 214] },
    },
    'deportiva-h': {
      tamano: [226, 334],
      ancla: [112.7, -31.5],
      gafas: 80,
      ref: { piel: [199, 133, 90], ropa: [54, 145, 210] },
    },
    'electrica-v': {
      tamano: [269, 334],
      ancla: [144.9, -27.8],
      gafas: 80,
      ref: { piel: [196, 126, 75], ropa: [47, 145, 213] },
    },
    'electrica-h': {
      tamano: [241, 325],
      ancla: [126.2, -30.8],
      gafas: 80,
      ref: { piel: [198, 134, 92], ropa: [63, 145, 203] },
    },
    'silla-h': {
      tamano: [266, 316],
      ancla: [133.3, -25.2],
      gafas: 80,
      ref: { piel: [215, 133, 85], ropa: [39, 131, 202] },
    },
    'muletas-v': {
      tamano: [195, 324],
      ancla: [91.6, -28.6],
      gafas: 80,
      ref: { piel: [204, 131, 78], ropa: [45, 146, 214] },
    },
    'muletas-h': {
      tamano: [174, 327],
      ancla: [81.1, -27.8],
      gafas: 80,
      ref: { piel: [201, 134, 91], ropa: [50, 145, 211] },
    },
  },
  cabezas: {
    lacio: {
      tamano: [167, 236],
      ancla: [108.6, 100.4],
      gafas: 79.6,
      ref: { piel: [204, 122, 78], cabello: [70, 36, 21] },
      gorra: { x: 50.1, y: -21.1, ancho: 116.9, alto: 89.5 },
      audifonos: { x: 27.7, y: -16.3, ancho: 161.9, alto: 128.1 },
    },
    rizado: {
      tamano: [150, 216],
      ancla: [62.8, 124.4],
      gafas: 81.6,
      ref: { piel: [211, 129, 84], cabello: [65, 34, 19] },
      gorra: { x: -0.7, y: -3.4, ancho: 127.1, alto: 97.2 },
      audifonos: { x: -24.3, y: -7.9, ancho: 174.3, alto: 147.4 },
    },
    corto: {
      tamano: [128, 193],
      ancla: [52.0, 103.2],
      gafas: 79.2,
      ref: { piel: [210, 126, 82], cabello: [67, 34, 19] },
      gorra: { x: -6.2, y: -17.7, ancho: 116.3, alto: 89.0 },
      audifonos: { x: -28.5, y: -15.0, ancho: 161.1, alto: 130.1 },
    },
    rizada: {
      tamano: [176, 220],
      ancla: [106.4, 102.0],
      gafas: 75.2,
      ref: { piel: [200, 119, 76], cabello: [57, 30, 19] },
      gorra: { x: 47.9, y: -15.8, ancho: 117.1, alto: 89.6 },
      audifonos: { x: 26.1, y: -12.1, ancho: 160.6, alto: 126.0 },
    },
    mono: {
      tamano: [138, 219],
      ancla: [89.6, 129.6],
      gafas: 74.4,
      ref: { piel: [202, 123, 81], cabello: [62, 33, 20] },
      gorra: { x: 35.0, y: 16.1, ancho: 109.3, alto: 83.6 },
      audifonos: { x: 13.9, y: 20.5, ancho: 151.3, alto: 119.7 },
    },
    rapado: {
      tamano: [129, 188],
      ancla: [52.6, 93.6],
      gafas: 81.2,
      ref: { piel: [206, 125, 81], cabello: [86, 47, 31] },
      gorra: { x: -7.0, y: -30.3, ancho: 119.3, alto: 91.3 },
      audifonos: { x: -30.0, y: -15.0, ancho: 165.2, alto: 117.4 },
    },
  },
  gorra: [300, 287],
  audifonos: [300, 225],
} as const
