// Opciones del creador de personaje

export const TONOS_PIEL = ['#f9d7b9', '#eebd94', '#d49a6a', '#b07447', '#8a5530', '#5e3a1e']

export const COLORES_CABELLO = [
  '#1c1c1c', '#4a2c17', '#8b5a2b', '#c68642', '#e8c07d', '#a33b2b', '#6c3483', '#2e86c1',
]

export const COLORES_ROPA = [
  '#e67e22', '#2e86c1', '#27ae60', '#8e44ad', '#c0392b', '#f1c40f', '#34495e', '#ec407a',
]

export const PEINADOS = [
  { id: 'corto', nombre: 'Corto' },
  { id: 'largo', nombre: 'Largo' },
  { id: 'rizado', nombre: 'Rizado' },
  { id: 'mono', nombre: 'Moño' },
  { id: 'rapado', nombre: 'Rapado' },
] as const

// Opciones del estilo ilustrado (piezas recortadas de los dibujos)
export const PEINADOS_ILUSTRADO = [
  { id: 'corto', nombre: 'Corto' },
  { id: 'largo', nombre: 'Largo lacio' },
  { id: 'rizado', nombre: 'Rizado corto' },
  { id: 'rizado-largo', nombre: 'Rizado largo' },
  { id: 'mono', nombre: 'Moño' },
  { id: 'rapado', nombre: 'Rapado' },
] as const

// 'a' ya no se ofrece (se veía raro); se conserva el id para personajes guardados
export const CUERPOS = [
  { id: 'a', nombre: 'Cuerpo 1' },
  { id: 'b', nombre: 'Cuerpo 2' },
] as const

export const ACCESORIOS_ILUSTRADO = [
  { id: 'ninguno', nombre: 'Ninguno' },
  { id: 'gorra', nombre: 'Gorra' },
  { id: 'audifonos', nombre: 'Audífonos' },
] as const

export const LENTES = [
  { id: 'no', nombre: 'Sin lentes' },
  { id: 'si', nombre: 'Con lentes' },
] as const

export const ACCESORIOS = [
  { id: 'ninguno', nombre: 'Ninguno' },
  { id: 'lentes', nombre: 'Lentes' },
  { id: 'gorra', nombre: 'Gorra' },
  { id: 'audifonos', nombre: 'Audífonos' },
] as const

export const GENEROS = [
  { id: 'varon', nombre: 'Varón' },
  { id: 'hembra', nombre: 'Hembra' },
] as const

// 'silla' es la silla clásica (id conservado para personajes guardados)
export const MOVILIDAD = [
  { id: 'a-pie', nombre: 'A pie' },
  { id: 'muletas', nombre: 'Muletas' },
  { id: 'silla', nombre: 'Silla clásica' },
  { id: 'silla-deportiva', nombre: 'Silla deportiva' },
  { id: 'silla-electrica', nombre: 'Silla eléctrica' },
] as const

// El dibujo simple ya no se ofrece; el id se conserva para leer personajes antiguos
export const ESTILOS = [
  { id: 'ilustrado', nombre: 'Ilustrado' },
  { id: 'clasico', nombre: 'Dibujo simple' },
] as const

export const COMPANEROS = [
  { id: 'gota', nombre: 'Gota', descripcion: 'Un espíritu del mar, juguetón y leal, que nunca te deja solo.' },
  { id: 'chispa', nombre: 'Chispa', descripcion: 'Una lucecita curiosa que ilumina lo que nadie ve.' },
  { id: 'pluma', nombre: 'Pluma', descripcion: 'Un ave que mira desde lo alto y nunca se rinde.' },
  { id: 'coral', nombre: 'Coral', descripcion: 'Una tortuga tranquila que conoce todos los caminos del mar.' },
] as const

export type Estilo = (typeof ESTILOS)[number]['id']
export type Peinado = (typeof PEINADOS)[number]['id'] | (typeof PEINADOS_ILUSTRADO)[number]['id']
export type Cuerpo = (typeof CUERPOS)[number]['id']
export type Accesorio = (typeof ACCESORIOS)[number]['id']
export type Movilidad = (typeof MOVILIDAD)[number]['id']
export type Genero = (typeof GENEROS)[number]['id']
export type Companero = (typeof COMPANEROS)[number]['id']

export interface Apariencia {
  estilo: Estilo
  genero: Genero
  cuerpo: Cuerpo
  lentes: boolean
  piel: string
  peinado: Peinado
  cabello: string
  ropa: string
  accesorio: Accesorio
  movilidad: Movilidad
}

export interface Avatar {
  apariencia: Apariencia
  companero: Companero
}

export const AVATAR_INICIAL: Avatar = {
  apariencia: {
    estilo: 'ilustrado',
    genero: 'varon',
    cuerpo: 'b',
    lentes: false,
    piel: TONOS_PIEL[2],
    peinado: 'corto',
    cabello: COLORES_CABELLO[1],
    ropa: COLORES_ROPA[1],
    accesorio: 'ninguno',
    movilidad: 'a-pie',
  },
  companero: 'gota',
}

function alAzar<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)]
}

export function avatarAleatorio(genero: Genero, movilidad: Movilidad): Avatar {
  return {
    apariencia: {
      estilo: 'ilustrado',
      genero,
      cuerpo: 'b',
      lentes: Math.random() < 0.4,
      piel: alAzar(TONOS_PIEL),
      peinado: alAzar(PEINADOS_ILUSTRADO).id,
      cabello: alAzar(COLORES_CABELLO),
      ropa: alAzar(COLORES_ROPA),
      accesorio: alAzar(ACCESORIOS_ILUSTRADO).id,
      movilidad,
    },
    companero: alAzar(COMPANEROS).id,
  }
}
