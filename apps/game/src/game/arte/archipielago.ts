// Ilustraciones del Archipiélago de los Oficios (generado a partir del arte de José).
// Cada isla tiene dos capas: el agua clara de la orilla (debajo de la barca) y la isla con
// sus edificios (se ordena por profundidad con la barca). Medidas en px de mundo, relativas
// al centro de la imagen ya escalada.

export interface ArteIsla {
  escala: number
  /** Zona donde la barca no puede entrar (orilla + agua clara) */
  zona: [number, number][]
  /** Borde inferior de la tierra: define si la barca pasa por delante o por detrás */
  fondo: number
  /** Altura de la imagen escalada (para colocar el nombre encima) */
  alto: number
  /** Dónde está de pie el personaje de la isla */
  personaje: { x: number; y: number }
}

export const ARTE_ISLAS: Record<string, ArteIsla> = {
  central: { escala: 0.58, fondo: 170, alto: 340, personaje: { x: 32, y: 97 }, zona: [[-246, -6], [-246, 75], [-233, 121], [-201, 143], [-97, 170], [60, 170], [170, 144], [215, 113], [246, 55], [246, -19], [229, -62], [135, -104], [-71, -105], [-150, -91], [-186, -73]] },
  realista: { escala: 0.5, fondo: 139, alto: 279, personaje: { x: 46, y: 88 }, zona: [[-214, -3], [-213, 50], [-156, 107], [-138, 118], [-52, 139], [68, 139], [153, 112], [187, 96], [213, 53], [212, -7], [190, -26], [121, -58], [-106, -64], [-144, -50]] },
  investigador: { escala: 0.5, fondo: 142, alto: 286, personaje: { x: -60, y: 77 }, zona: [[-205, 15], [-205, 65], [-140, 123], [-68, 142], [79, 142], [148, 126], [176, 113], [204, 70], [204, 17], [152, -20], [-92, -36], [-172, -7]] },
  artistico: { escala: 0.5, fondo: 131, alto: 263, personaje: { x: -68, y: 78 }, zona: [[198, 6], [167, -18], [84, -50], [-94, -44], [-178, -10], [-198, 8], [-198, 61], [-178, 80], [-102, 118], [-61, 130], [54, 131], [166, 94], [198, 58]] },
  social: { escala: 0.5, fondo: 146, alto: 293, personaje: { x: 75, y: 88 }, zona: [[204, 6], [140, -38], [86, -54], [-134, -29], [-183, -5], [-203, 12], [-205, 71], [-153, 110], [-77, 146], [60, 146], [133, 131], [167, 114], [204, 60]] },
  emprendedor: { escala: 0.5, fondo: 133, alto: 268, personaje: { x: -65, y: 76 }, zona: [[-215, 1], [-215, 55], [-135, 117], [-81, 133], [66, 133], [144, 117], [174, 102], [215, 55], [215, -1], [192, -22], [117, -53], [-35, -97], [-97, -76], [-193, -18]] },
  convencional: { escala: 0.5, fondo: 150, alto: 300, personaje: { x: 36, y: 102 }, zona: [[-204, 6], [-204, 66], [-182, 113], [-152, 134], [-72, 150], [76, 150], [144, 133], [170, 121], [204, 72], [204, 19], [180, 0], [156, -9], [-80, -49], [-126, -42]] },
}

export const IMAGEN_ISLA = (id: string) => `/fondos/archipielago/isla-${id}.webp`
export const IMAGEN_AGUA = (id: string) => `/fondos/archipielago/isla-${id}-agua.webp`
export const IMAGEN_PERSONAJE = (id: string) => `/personajes/${id}.webp`
