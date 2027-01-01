/** Reto por enlace: misma semilla y una marca que superar, sin servidor. */
export interface Desafio {
  modo: 'maraton' | 'ultra' | 'sprint'
  semilla: number
  meta: number
  nombre: string
}

export function enlaceDe(d: Desafio, origen: string): string {
  const q = new URLSearchParams({ s: d.semilla.toString(36), m: String(d.meta), de: d.nombre })
  return `${origen}/jugar/${d.modo}?${q}`
}

/** Devuelve null si el enlace no trae un reto válido. */
export function leerDesafio(modo: string, consulta: string): Desafio | null {
  if (modo !== 'maraton' && modo !== 'ultra' && modo !== 'sprint') return null
  const q = new URLSearchParams(consulta)
  const semilla = parseInt(q.get('s') ?? '', 36)
  const meta = Number(q.get('m'))
  if (!Number.isInteger(semilla) || semilla < 0 || semilla > 0xffffffff || !Number.isInteger(meta) || meta <= 0) return null
  return { modo, semilla, meta, nombre: (q.get('de') ?? '').trim().slice(0, 24) || 'Un albañil' }
}

/** En sprint la meta es un tiempo en milisegundos: gana quien tarda menos. */
export const superado = (d: Desafio, puntos: number, tiempoMs: number, ganada: boolean): boolean =>
  d.modo === 'sprint' ? ganada && tiempoMs < d.meta : puntos > d.meta
