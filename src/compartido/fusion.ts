/** Une el progreso de dos sitios (navegador y cuenta) sin perder ni duplicar. */
import type { Modo } from '../motor/modos'
import { MODOS } from '../motor/modos'
import { ESTADISTICAS_BASE, type Estadisticas } from '../persistencia/progreso'
import { ordenarRecords, type Record_ } from '../persistencia/records'

export interface Progreso {
  estadisticas: Estadisticas
  records: Partial<Record<Modo, Record_[]>>
}

const numero = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0)

const esRecord = (r: unknown): r is Record_ => {
  const x = r as Partial<Record_> | null
  return !!x && typeof x.fecha === 'string' && x.fecha.length <= 30 &&
    [x.puntos, x.lineas, x.tiempoMs, x.nivel].every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)
}

/** Acepta datos de fuera y se queda solo con lo que tiene la forma esperada. */
export function limpiarProgreso(crudo: unknown): Progreso {
  const { estadisticas, records } = (crudo ?? {}) as { estadisticas?: Record<string, unknown>; records?: Record<string, unknown> }
  const claves = Object.keys(ESTADISTICAS_BASE) as (keyof Estadisticas)[]
  const limpias = Object.fromEntries(claves.map((c) => [c, numero(estadisticas?.[c])])) as unknown as Estadisticas
  const porModo: Progreso['records'] = {}
  for (const modo of Object.keys(MODOS) as Modo[]) {
    const lista = records?.[modo]
    if (!Array.isArray(lista)) continue
    porModo[modo] = lista.filter(esRecord).slice(0, 10)
      .map(({ puntos, lineas, tiempoMs, nivel, fecha }) => ({ puntos, lineas, tiempoMs, nivel, fecha }))
  }
  return { estadisticas: limpias, records: porModo }
}

/** Los contadores se quedan con el mayor: sincronizar dos veces no suma dos veces. */
export function fusionar(a: Progreso, b: Progreso): Progreso {
  const claves = Object.keys(ESTADISTICAS_BASE) as (keyof Estadisticas)[]
  const estadisticas = Object.fromEntries(claves.map((c) => [c, Math.max(a.estadisticas[c], b.estadisticas[c])])) as unknown as Estadisticas
  const tiempos = [a.estadisticas.mejorSprintMs, b.estadisticas.mejorSprintMs].filter(Boolean)
  estadisticas.mejorSprintMs = tiempos.length ? Math.min(...tiempos) : 0

  const records: Progreso['records'] = {}
  for (const modo of Object.keys(MODOS) as Modo[]) {
    const unicos = new Map<string, Record_>()
    for (const r of [...(a.records[modo] ?? []), ...(b.records[modo] ?? [])]) unicos.set(`${r.fecha}|${r.puntos}|${r.lineas}`, r)
    if (unicos.size) records[modo] = ordenarRecords(modo, [...unicos.values()]).slice(0, 10)
  }
  return { estadisticas, records }
}
