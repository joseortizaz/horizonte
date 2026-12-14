import { supabase } from '../lib/supabase'

// Acto VII: Puerto del Mañana. En cada muelle se construye una pieza del barco
// con el que el joven zarpa hacia su futuro. Los identificadores son los mismos
// que en la migración 20261215000000_puerto_manana.sql.

export type Muelle = 'vision' | 'metas' | 'vientos' | 'oportunidades'

export const MUELLES: Record<Muelle, { nombre: string; persona: string; pieza: string; titulo: string }> = {
  vision: { nombre: 'Muelle de la Visión', persona: 'Leandro', pieza: 'la vela', titulo: 'El catalejo' },
  metas: { nombre: 'Muelle de las Metas', persona: 'Doña Isabel', pieza: 'el casco', titulo: 'Tabla por tabla' },
  vientos: { nombre: 'Muelle de los Vientos', persona: 'Gabo', pieza: 'el timón', titulo: 'Si cambia el viento' },
  oportunidades: { nombre: 'Muelle de las Oportunidades', persona: 'Yeni', pieza: 'la brújula', titulo: 'Mi brújula' },
}

// ---------- Visión ----------
export const PISTAS_VISION = [
  '¿Dónde vives? ¿Con quién?',
  '¿Qué haces en un día normal: estudias, trabajas, tienes tu negocio?',
  '¿Qué cosas te hacen sentir orgullo de ti?',
  '¿Cómo te cuidas y cómo ayudas a los demás?',
]

// ---------- Metas ----------
// Las mismas áreas del Diario (sin "Otra"), para que una meta pueda volverse ruta
export const AREAS_METAS = [
  { id: 'estudios', nombre: 'Estudios', ejemplo: 'Terminar el bachillerato con buen índice' },
  { id: 'vocacion', nombre: 'Vocación y trabajo', ejemplo: 'Hacer un curso técnico de lo que me gusta' },
  { id: 'relaciones', nombre: 'Familia y relaciones', ejemplo: 'Pasar más tiempo de calidad con mi familia' },
  { id: 'salud', nombre: 'Salud y bienestar', ejemplo: 'Hacer ejercicio tres veces por semana' },
  { id: 'finanzas', nombre: 'Dinero', ejemplo: 'Ahorrar para mi primera computadora' },
  { id: 'proposito', nombre: 'Valores y propósito', ejemplo: 'Ser voluntario en mi comunidad' },
] as const

export const nombreAreaMeta = (id: string) => AREAS_METAS.find((a) => a.id === id)?.nombre ?? id

// ---------- Vientos (planes B) ----------
export interface Viento {
  situacion: string
  opciones: { texto: string; mejor: boolean; comentario: string }[]
}

export const VIENTOS: Viento[] = [
  {
    situacion: 'Solicitas entrar a la carrera que quieres en la universidad pública y no te admiten este semestre.',
    opciones: [
      { texto: 'Me rindo: eso no es para mí.', mejor: false, comentario: 'Un "no" de hoy no es un "no" para siempre. Hay más de un camino.' },
      {
        texto: 'Pregunto por qué, me preparo mejor y vuelvo a solicitar; mientras tanto, hago un curso relacionado.',
        mejor: true,
        comentario: '¡Eso es timón! Mismo destino, otra ruta, y sin perder el tiempo.',
      },
      { texto: 'Me inscribo en cualquier cosa, lo que sea, para no quedarme sin nada.', mejor: false, comentario: 'Moverse está bien, pero sin perder de vista a dónde quieres llegar.' },
    ],
  },
  {
    situacion: 'En tu casa necesitan que trabajes y no puedes estudiar a tiempo completo.',
    opciones: [
      {
        texto: 'Busco estudiar de noche, los fines de semana o a distancia, y trabajo en algo que me sume experiencia.',
        mejor: true,
        comentario: 'Así se navega con viento en contra: avanzas más lento, pero avanzas.',
      },
      { texto: 'Dejo los estudios para siempre: ya no hay tiempo.', mejor: false, comentario: 'Hay modalidades pensadas justo para quien trabaja. Pausar no es abandonar.' },
      { texto: 'No le digo a nadie y trato de hacerlo todo solo, aunque me agote.', mejor: false, comentario: 'Pedir ayuda y organizarte es parte del plan. Nadie navega solo.' },
    ],
  },
  {
    situacion: 'Tu familia se muda a otra ciudad y tienes que dejar tu escuela y a tus amistades.',
    opciones: [
      { texto: 'Me encierro: allá no voy a conocer a nadie.', mejor: false, comentario: 'Es normal sentir tristeza. Pero cerrarte hace el cambio más difícil.' },
      { texto: 'Hago como si nada y no hablo de lo que siento.', mejor: false, comentario: 'Lo que se habla se lleva mejor. Contar lo que sientes también es plan B.' },
      {
        texto: 'Mantengo el contacto con mis amistades, busco un grupo o actividad nueva allá y hablo con el orientador de la nueva escuela.',
        mejor: true,
        comentario: 'Cambias de puerto, pero no de rumbo. ¡Bien pensado!',
      },
    ],
  },
]

// ---------- Oportunidades ----------
// Recursos reales de la República Dominicana y de la propia red del joven
export const RECURSOS = [
  { id: 'infotep', nombre: 'INFOTEP', detalle: 'Cursos técnicos gratuitos para jóvenes y adultos en todo el país.' },
  { id: 'becas', nombre: 'Becas del MESCyT', detalle: 'Becas nacionales e internacionales para estudios superiores.' },
  { id: 'empleo', nombre: 'Servicio Nacional de Empleo', detalle: 'Bolsa de empleo y orientación laboral del Ministerio de Trabajo.' },
  { id: 'primer-empleo', nombre: 'Pasantías y primer empleo', detalle: 'Pasantías del liceo o politécnico y programas para jóvenes sin experiencia.' },
  { id: 'orientador', nombre: 'Orientador escolar', detalle: 'Te ayuda a elegir carrera, buscar becas y resolver problemas en la escuela.' },
  { id: 'emprender', nombre: 'Programas de emprendimiento', detalle: 'Cursos, asesoría y acompañamiento para empezar un negocio, como los de INFOTEP y los Centros Mipymes del Ministerio de Industria, Comercio y Mipymes (MICM).' },
  { id: 'universidad', nombre: 'Admisiones y bienestar estudiantil', detalle: 'Las oficinas de la universidad informan sobre carreras, horarios, ayudas y becas internas.' },
  { id: 'red', nombre: 'Mi red de apoyo', detalle: 'Las personas de confianza que pusiste en tu red, en la Ciudad de los Vínculos.' },
] as const

export const nombreRecurso = (id: string) => RECURSOS.find((r) => r.id === id)?.nombre ?? id

export const NECESIDADES = [
  { texto: 'Quiero aprender un oficio técnico sin pagar.', recurso: 'infotep' },
  { texto: 'Quiero estudiar en la universidad, pero no me alcanza el dinero.', recurso: 'becas' },
  { texto: 'Busco trabajo y no sé dónde están las vacantes.', recurso: 'empleo' },
  { texto: 'Quiero ganar experiencia, pero nadie me contrata sin experiencia.', recurso: 'primer-empleo' },
  { texto: 'No sé qué carrera elegir.', recurso: 'orientador' },
  { texto: 'Tengo una idea de negocio y no sé por dónde empezar.', recurso: 'emprender' },
]

// ---------- Datos ----------
export interface Puerto {
  vision: { cinco: string; diez: string } | null
  metas: { area: string; meta: string }[]
  aciertos_vientos: number | null
  plan_b: string | null
  recursos: string[]
  carta_fecha: string | null
  carta_abrir: string | null
}

export async function cargarPuerto(): Promise<Puerto | null> {
  const { data, error } = await supabase
    .from('manana')
    .select('vision, metas, aciertos_vientos, plan_b, recursos, carta_fecha, carta_abrir')
    .maybeSingle()
  if (error || !data) return null
  return {
    vision: (data.vision as Puerto['vision']) ?? null,
    metas: (data.metas as Puerto['metas']) ?? [],
    aciertos_vientos: (data.aciertos_vientos as number | null) ?? null,
    plan_b: (data.plan_b as string | null) ?? null,
    recursos: (data.recursos as string[]) ?? [],
    carta_fecha: (data.carta_fecha as string | null) ?? null,
    carta_abrir: (data.carta_abrir as string | null) ?? null,
  }
}

// Devuelve el nivel de riesgo de los textos, o null si no se pudo guardar
export async function guardarMuelle(muelle: Muelle, datos: Record<string, unknown>): Promise<string | null> {
  const { data, error } = await supabase.rpc('guardar_muelle_manana', { p_muelle: muelle, p_datos: datos })
  if (error) return null
  return (data as string | null) ?? 'ninguno'
}

export async function guardarCarta(carta: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('guardar_carta_manana', { p_carta: carta })
  if (error) return null
  return (data as string | null) ?? 'ninguno'
}

export interface Carta {
  carta: string | null // null mientras siga sellada
  carta_fecha: string
  carta_abrir: string
}

export async function cargarCarta(): Promise<Carta | null> {
  const { data, error } = await supabase.rpc('mi_carta')
  if (error || !data) return null
  const fila = (Array.isArray(data) ? data[0] : data) as Carta | undefined
  return fila ?? null
}

export function fechaLarga(iso: string) {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' })
}
