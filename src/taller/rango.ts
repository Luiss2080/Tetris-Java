/** Rango del jugador: experiencia permanente calculada de las estadísticas, así se sincroniza sola. */
import type { Estadisticas } from '../persistencia/progreso'

export const RANGOS = ['Peón', 'Ayudante', 'Medio oficial', 'Oficial', 'Maestro de obra', 'Capataz', 'Arquitecto'] as const

export const xpTotal = (e: Estadisticas): number => e.lineas * 10 + e.cuartetos * 40 + e.partidas * 5 + e.estrellas * 100

/** Cada rango pide más que el anterior: 0, 500, 1500, 3000, 5000… */
export const umbral = (indice: number): number => 250 * indice * (indice + 1)

export function rangoDe(e: Estadisticas): { nombre: string; indice: number; xp: number; desde: number; hasta: number | null } {
  const xp = xpTotal(e)
  let indice = 0
  while (indice < RANGOS.length - 1 && xp >= umbral(indice + 1)) indice++
  return { nombre: RANGOS[indice], indice, xp, desde: umbral(indice), hasta: indice === RANGOS.length - 1 ? null : umbral(indice + 1) }
}
