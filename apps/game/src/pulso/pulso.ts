import { supabase } from '../lib/supabase'

// ======================================================
//  Bosque del Pulso (Acto IV): retos de bienestar y el hábito elegido.
//  Tras cada reto, el joven dice qué tan fácil le resulta en su vida diaria
//  (1 me cuesta · 2 a veces · 3 casi siempre). En el faro elige uno o dos hábitos.
//  Solo lo ve el joven.
// ======================================================

export type TemaReto = 'sueno' | 'calma' | 'pantallas'
export type Tema = TemaReto | 'sustancias'

export const TEMAS: Record<Tema, { nombre: string; lugar: string; guardian: string }> = {
  sueno: { nombre: 'Sueño y descanso', lugar: 'Claro del Descanso', guardian: 'Don Lucio' },
  calma: { nombre: 'Calma y estrés', lugar: 'Cascada de la Calma', guardian: 'Marisol' },
  pantallas: { nombre: 'Pantallas y redes', lugar: 'Sendero de las Pantallas', guardian: 'Joel' },
  sustancias: { nombre: 'Decir que no', lugar: 'La Fogata', guardian: 'Rafa' },
}

export const FACILIDAD = ['Me cuesta bastante', 'A veces lo logro', 'Lo hago casi siempre']

// Los mismos identificadores están en la migración (guardar_habitos_pulso los valida)
export const HABITOS: { id: string; tema: Tema; texto: string }[] = [
  { id: 'sueno-celular', tema: 'sueno', texto: 'Dejar el celular lejos de la cama al dormir' },
  { id: 'sueno-hora', tema: 'sueno', texto: 'Acostarme más o menos a la misma hora entre semana' },
  { id: 'sueno-pantallas', tema: 'sueno', texto: 'Apagar las pantallas media hora antes de dormir' },
  { id: 'calma-respirar', tema: 'calma', texto: 'Hacer la respiración 4-6 una vez al día' },
  { id: 'calma-pausa', tema: 'calma', texto: 'Tomar una pausa de cinco minutos cuando me sienta a mil' },
  { id: 'calma-contar', tema: 'calma', texto: 'Contarle a alguien de confianza cómo me siento, una vez por semana' },
  { id: 'pantallas-silencio', tema: 'pantallas', texto: 'Silenciar las notificaciones de los grupos por la noche' },
  { id: 'pantallas-limite', tema: 'pantallas', texto: 'Ponerle un límite de tiempo a la app que más uso' },
  { id: 'pantallas-hora', tema: 'pantallas', texto: 'Pasar una hora al día sin pantallas, haciendo algo que me guste' },
  { id: 'sustancias-frase', tema: 'sustancias', texto: 'Tener lista mi frase para decir que no' },
  {
    id: 'sustancias-planes',
    tema: 'sustancias',
    texto: 'Proponer planes con mis amistades que no giren alrededor del alcohol o el vapeo',
  },
]

export interface Pulso {
  retos: Partial<Record<TemaReto, number>>
  habitos: string[]
}

export async function cargarPulso(): Promise<Pulso | null> {
  const { data, error } = await supabase.from('pulso').select('retos, habitos').maybeSingle()
  if (error || !data) return null
  return { retos: (data.retos as Pulso['retos']) ?? {}, habitos: (data.habitos as string[]) ?? [] }
}

export async function guardarReto(tema: TemaReto, facilidad: number, detalle: Record<string, unknown>) {
  const { error } = await supabase.rpc('guardar_reto_pulso', { p_tema: tema, p_facilidad: facilidad, p_detalle: detalle })
  return !error
}

export async function guardarHabitos(habitos: string[]) {
  const { error } = await supabase.rpc('guardar_habitos_pulso', { p_habitos: habitos })
  return !error
}

// El tema que más le cuesta (según lo que dijo tras cada reto), para sugerir un hábito
export function temaSugerido(retos: Pulso['retos']): TemaReto | null {
  const lista = (Object.entries(retos) as [TemaReto, number][]).sort((a, b) => a[1] - b[1])
  return lista.length ? lista[0][0] : null
}
