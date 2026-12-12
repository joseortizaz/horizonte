import { supabase } from '../lib/supabase'

// ======================================================
//  Mi red de apoyo (Acto III, Ciudad de los Vínculos)
//  El joven marca con quién cuenta en cuatro situaciones, por roles
//  (mamá, docente, amigo…), nunca con nombres de otras personas.
//  Solo lo ve el joven: el panel del orientador no lo muestra.
// ======================================================

export const SITUACIONES = [
  { id: 'contar', texto: 'Cuando algo me preocupa y necesito contarlo' },
  { id: 'estudios', texto: 'Cuando necesito ayuda con los estudios o con una decisión importante' },
  { id: 'compartir', texto: 'Para pasarla bien y compartir' },
  { id: 'peligro', texto: 'Si alguna vez estoy en peligro o alguien me hace daño' },
] as const

export type Situacion = (typeof SITUACIONES)[number]['id']

// Los mismos identificadores están en la migración (guardar_red_apoyo los valida)
export const ROLES = [
  { id: 'mama', nombre: 'Mamá', corto: 'Mamá' },
  { id: 'papa', nombre: 'Papá', corto: 'Papá' },
  { id: 'abuela', nombre: 'Abuela', corto: 'Abuela' },
  { id: 'abuelo', nombre: 'Abuelo', corto: 'Abuelo' },
  { id: 'hermano', nombre: 'Hermana o hermano', corto: 'Hermanos' },
  { id: 'tio', nombre: 'Tía o tío', corto: 'Tíos' },
  { id: 'familiar', nombre: 'Otro familiar', corto: 'Familiar' },
  { id: 'tutor', nombre: 'Madrina, padrino o tutor', corto: 'Padrinos' },
  { id: 'amigo', nombre: 'Amiga o amigo', corto: 'Amistades' },
  { id: 'pareja', nombre: 'Pareja', corto: 'Pareja' },
  { id: 'docente', nombre: 'Docente', corto: 'Docente' },
  { id: 'orientador', nombre: 'Orientador u orientadora', corto: 'Orientación' },
  { id: 'entrenador', nombre: 'Entrenador o entrenadora', corto: 'Deporte' },
  { id: 'vecino', nombre: 'Vecina o vecino', corto: 'Vecinos' },
  { id: 'lider', nombre: 'Líder de mi comunidad o iglesia', corto: 'Comunidad' },
  { id: 'psicologo', nombre: 'Psicóloga o psicólogo', corto: 'Psicología' },
  { id: 'otro', nombre: 'Otra persona', corto: 'Otra persona' },
] as const

export type Red = Record<Situacion, string[]>

export const RED_VACIA: Red = { contar: [], estudios: [], compartir: [], peligro: [] }

export const nombreRol = (id: string) => ROLES.find((r) => r.id === id)?.nombre ?? id
export const nombreCorto = (id: string) => ROLES.find((r) => r.id === id)?.corto ?? id

// Cuántas situaciones cubre cada rol: 3 o 4 = círculo cercano, 2 = medio, 1 = externo
export function circulos(red: Red) {
  const veces = new Map<string, number>()
  for (const s of SITUACIONES) for (const rol of red[s.id]) veces.set(rol, (veces.get(rol) ?? 0) + 1)
  const orden = (a: string, b: string) => ROLES.findIndex((r) => r.id === a) - ROLES.findIndex((r) => r.id === b)
  const de = (f: (n: number) => boolean) => [...veces].filter(([, n]) => f(n)).map(([rol]) => rol).sort(orden)
  return { cercano: de((n) => n >= 3), medio: de((n) => n === 2), externo: de((n) => n === 1) }
}

export async function cargarRed(): Promise<Red | null> {
  const { data, error } = await supabase.from('red_apoyo').select('situaciones').maybeSingle()
  if (error || !data) return null
  return { ...RED_VACIA, ...(data.situaciones as Partial<Red>) }
}

export async function guardarRed(red: Red) {
  const { error } = await supabase.rpc('guardar_red_apoyo', { p_red: red })
  return !error
}
