import { supabase } from '../lib/supabase'

// ======================================================
//  Mercado de las Mareas (Acto V): la simulación de las Cuatro Mareas
//  y la meta de ahorro que el joven se pone en el faro (también va al Diario).
//  No se pregunta cuánto dinero tiene el joven ni su familia. Solo lo ve el joven.
// ======================================================

export interface ResultadoSimulacion {
  ahorro: number
  meta: number
  lograda: boolean
  decisiones: Record<string, string>
}

export interface MetaAhorro {
  para: string
  monto: number
  semanas: number
}

export interface Mercado {
  simulacion: ResultadoSimulacion | null
  meta: MetaAhorro | null
}

export const formatoRD = (n: number) => `RD$${Math.round(n).toLocaleString('en-US')}`

export const aporteSemanal = (m: MetaAhorro) => Math.ceil(m.monto / Math.max(1, m.semanas))

export async function cargarMercado(): Promise<Mercado | null> {
  const { data, error } = await supabase.from('mercado').select('simulacion, meta').maybeSingle()
  if (error || !data) return null
  return {
    simulacion: (data.simulacion as ResultadoSimulacion | null) ?? null,
    meta: (data.meta as MetaAhorro | null) ?? null,
  }
}

export async function guardarSimulacion(r: ResultadoSimulacion) {
  const { error } = await supabase.rpc('guardar_simulacion_mercado', {
    p_ahorro: r.ahorro,
    p_lograda: r.lograda,
    p_decisiones: r.decisiones,
  })
  return !error
}

// Devuelve el nivel de riesgo del texto ("para qué"), o null si no se pudo guardar
export async function guardarMetaAhorro(m: MetaAhorro): Promise<string | null> {
  const { data, error } = await supabase.rpc('guardar_meta_ahorro', {
    p_para: m.para,
    p_monto: m.monto,
    p_semanas: m.semanas,
  })
  if (error) return null
  return (data as string | null) ?? 'ninguno'
}

// Lo que más suele frenar un ahorro, con una idea de plan para cada cosa
export const OBSTACULOS = [
  { id: 'impulso', texto: 'compro algo sin pensarlo', plan: 'espero 48 horas antes de comprar y me pregunto si lo necesito' },
  { id: 'prestado', texto: 'me piden prestado', plan: 'digo con cariño que ese dinero ya tiene un destino' },
  { id: 'imprevistos', texto: 'me sale un gasto que no esperaba', plan: 'lo pago y la semana siguiente aparto un poquito más' },
  { id: 'olvido', texto: 'se me olvida apartar', plan: 'aparto el ahorro el mismo día que me entra el dinero' },
  { id: 'tentaciones', texto: 'me tientan una oferta, una rifa o una apuesta', plan: 'me recuerdo que la suerte fácil casi siempre sale cara y sigo con mi plan' },
] as const
