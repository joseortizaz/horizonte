import { supabase } from '../lib/supabase'

// ======================================================
//  Cumbre del Sentido (Acto VI): cuatro miradores con un reto cada uno
//  (valores, fortalezas, aporte a los demás y superar la adversidad)
//  y, en la cima, el escudo personal. Solo lo ve el joven.
//  Los identificadores también están en la migración (las funciones los validan).
// ======================================================

export type Mirador = 'valores' | 'fortalezas' | 'aporte' | 'tormenta'

export const MIRADORES: Record<Mirador, { nombre: string; persona: string }> = {
  valores: { nombre: 'Mirador de los Valores', persona: 'Doña Clara' },
  fortalezas: { nombre: 'Mirador de las Fortalezas', persona: 'Tito' },
  aporte: { nombre: 'Mirador del Aporte', persona: 'Mayra' },
  tormenta: { nombre: 'Mirador de la Tormenta', persona: 'Kelvin' },
}

// `con` = el nombre con artículo, para las frases de los personajes
export const VALORES = [
  { id: 'honestidad', nombre: 'Honestidad', con: 'la honestidad' },
  { id: 'familia', nombre: 'Familia', con: 'la familia' },
  { id: 'amistad', nombre: 'Amistad', con: 'la amistad' },
  { id: 'respeto', nombre: 'Respeto', con: 'el respeto' },
  { id: 'responsabilidad', nombre: 'Responsabilidad', con: 'la responsabilidad' },
  { id: 'libertad', nombre: 'Libertad', con: 'la libertad' },
  { id: 'justicia', nombre: 'Justicia', con: 'la justicia' },
  { id: 'solidaridad', nombre: 'Solidaridad', con: 'la solidaridad' },
  { id: 'creatividad', nombre: 'Creatividad', con: 'la creatividad' },
  { id: 'aprendizaje', nombre: 'Aprender', con: 'aprender' },
  { id: 'salud', nombre: 'Salud', con: 'la salud' },
  { id: 'alegria', nombre: 'Alegría', con: 'la alegría' },
  { id: 'esfuerzo', nombre: 'Esfuerzo', con: 'el esfuerzo' },
  { id: 'lealtad', nombre: 'Lealtad', con: 'la lealtad' },
  { id: 'espiritualidad', nombre: 'Espiritualidad', con: 'la espiritualidad' },
  { id: 'naturaleza', nombre: 'Cuidar la naturaleza', con: 'cuidar la naturaleza' },
] as const

export const FORTALEZAS = [
  { id: 'valentia', nombre: 'Valentía', con: 'la valentía' },
  { id: 'paciencia', nombre: 'Paciencia', con: 'la paciencia' },
  { id: 'creatividad', nombre: 'Creatividad', con: 'la creatividad' },
  { id: 'humor', nombre: 'Buen humor', con: 'el buen humor' },
  { id: 'amabilidad', nombre: 'Amabilidad', con: 'la amabilidad' },
  { id: 'perseverancia', nombre: 'Perseverancia', con: 'la perseverancia' },
  { id: 'liderazgo', nombre: 'Liderazgo', con: 'el liderazgo' },
  { id: 'curiosidad', nombre: 'Curiosidad', con: 'la curiosidad' },
  { id: 'equipo', nombre: 'Trabajo en equipo', con: 'el trabajo en equipo' },
  { id: 'gratitud', nombre: 'Gratitud', con: 'la gratitud' },
  { id: 'autocontrol', nombre: 'Autocontrol', con: 'el autocontrol' },
  { id: 'esperanza', nombre: 'Esperanza', con: 'la esperanza' },
  { id: 'sinceridad', nombre: 'Sinceridad', con: 'la sinceridad' },
  { id: 'organizacion', nombre: 'Organización', con: 'la organización' },
  { id: 'escuchar', nombre: 'Saber escuchar', con: 'saber escuchar' },
  { id: 'justicia', nombre: 'Sentido de justicia', con: 'el sentido de justicia' },
] as const

export const CAUSAS = [
  {
    id: 'ambiente',
    nombre: 'Cuidar el ambiente',
    acciones: ['Recoger basura en un lugar de mi barrio con mis amistades', 'Usar menos plástico en mi casa', 'Sembrar y cuidar una planta'],
  },
  {
    id: 'animales',
    nombre: 'Proteger a los animales',
    acciones: ['Darle agua y comida a un animal de la calle', 'Ayudar a un refugio compartiendo sus publicaciones', 'Cuidar mejor a mi mascota'],
  },
  {
    id: 'ninos',
    nombre: 'Ayudar a la niñez',
    acciones: ['Ayudar con la tarea a alguien más pequeño de mi familia', 'Leerle un cuento a un niño o una niña', 'Donar juguetes o ropa que ya no uso'],
  },
  {
    id: 'mayores',
    nombre: 'Acompañar a las personas mayores',
    acciones: ['Llamar o visitar a mis abuelos', 'Ayudar a un vecino mayor con un mandado', 'Pedirle a una persona mayor que me cuente una historia de su vida'],
  },
  {
    id: 'educacion',
    nombre: 'Que todo el mundo pueda aprender',
    acciones: ['Explicarle una materia a un compañero', 'Donar libros que ya leí', 'Armar un grupo de estudio'],
  },
  {
    id: 'salud',
    nombre: 'La salud de mi comunidad',
    acciones: ['Eliminar el agua estancada de mi casa contra el dengue', 'Compartir información de salud confiable', 'Acompañar a alguien de mi familia al médico'],
  },
  {
    id: 'igualdad',
    nombre: 'Que nadie sea discriminado',
    acciones: ['Defender a alguien cuando se burlan de él o de ella', 'Incluir a alguien que siempre está solo', 'Aprender sobre una cultura distinta a la mía'],
  },
  {
    id: 'cultura',
    nombre: 'El arte y la cultura',
    acciones: ['Enseñarle a alguien algo que sé hacer', 'Unirme a un grupo de arte, música o teatro', 'Mostrar mi talento en la escuela o en el barrio'],
  },
  {
    id: 'deporte',
    nombre: 'El deporte en mi barrio',
    acciones: ['Organizar un partido con los más pequeños del barrio', 'Entrenar a alguien menor en lo que sé', 'Ayudar a cuidar la cancha o el play'],
  },
  {
    id: 'comunidad',
    nombre: 'Mi barrio y mi comunidad',
    acciones: ['Ayudar en una actividad de la junta de vecinos', 'Arreglar o pintar algo del barrio con otras personas', 'Hacerle un mandado a un vecino que lo necesite'],
  },
] as const

export const nombreValor = (id: string) => VALORES.find((v) => v.id === id)?.nombre ?? id
export const nombreFortaleza = (id: string) => FORTALEZAS.find((f) => f.id === id)?.nombre ?? id
export const nombreCausa = (id: string) => CAUSAS.find((c) => c.id === id)?.nombre ?? id
// La acción se guarda como "causa-n" (n = 1 a 3)
export function textoAccion(id: string | null) {
  if (!id) return null
  const [causa, n] = id.split('-')
  return CAUSAS.find((c) => c.id === causa)?.acciones[Number(n) - 1] ?? null
}

export const COLORES_ESCUDO = ['#1f618d', '#b03a2e', '#1e8449', '#7d3c98', '#d68910', '#17202a']
export const FORMAS_ESCUDO = [
  { id: 'clasico', nombre: 'Clásico' },
  { id: 'redondo', nombre: 'Redondo' },
  { id: 'bandera', nombre: 'Bandera' },
] as const
export const SIMBOLOS = [
  { id: 'estrella', nombre: 'Estrella' },
  { id: 'montana', nombre: 'Montaña' },
  { id: 'corazon', nombre: 'Corazón' },
  { id: 'sol', nombre: 'Sol' },
  { id: 'libro', nombre: 'Libro' },
  { id: 'arbol', nombre: 'Árbol' },
  { id: 'ola', nombre: 'Ola' },
  { id: 'faro', nombre: 'Faro' },
] as const
export const LEMAS = ['Paso a paso, pero sin parar', 'Me caigo y me levanto', 'Lo que soy, lo comparto', 'Con valor y con cariño']

export interface Escudo {
  forma: string
  color: string
  simbolo: string
  lema: string
}

export interface Cumbre {
  valores: string[]
  fortalezas: string[]
  fortaleza_principal: string | null
  causas: string[]
  accion: string | null
  reencuadres: number | null
  escudo: Escudo | null
}

export async function cargarCumbre(): Promise<Cumbre | null> {
  const { data, error } = await supabase
    .from('cumbre')
    .select('valores, fortalezas, fortaleza_principal, causas, accion, reencuadres, escudo')
    .maybeSingle()
  if (error || !data) return null
  return {
    valores: (data.valores as string[]) ?? [],
    fortalezas: (data.fortalezas as string[]) ?? [],
    fortaleza_principal: (data.fortaleza_principal as string | null) ?? null,
    causas: (data.causas as string[]) ?? [],
    accion: (data.accion as string | null) ?? null,
    reencuadres: (data.reencuadres as number | null) ?? null,
    escudo: (data.escudo as Escudo | null) ?? null,
  }
}

export async function guardarMirador(mirador: Mirador, datos: Record<string, unknown>) {
  const { error } = await supabase.rpc('guardar_mirador_cumbre', { p_mirador: mirador, p_datos: datos })
  return !error
}

// Devuelve el nivel de riesgo del lema, o null si no se pudo guardar
export async function guardarEscudo(e: Escudo): Promise<string | null> {
  const { data, error } = await supabase.rpc('guardar_escudo_cumbre', {
    p_forma: e.forma,
    p_color: e.color,
    p_simbolo: e.simbolo,
    p_lema: e.lema,
  })
  if (error) return null
  return (data as string | null) ?? 'ninguno'
}
