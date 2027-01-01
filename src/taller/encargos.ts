/** Encargos del día: tres metas que cambian cada fecha y pagan experiencia. */
import type { Almacen } from '../persistencia/almacen'
import { sumarXp, type Partidilla } from './temporada'

export type Medida = 'lineas' | 'puntos' | 'partidas' | 'cuartetos'

export interface Encargo {
  id: string
  texto: string
  medida: Medida
  meta: number
  xp: number
}

const POZO: Encargo[] = [
  { id: 'l10', texto: 'Levanta 10 hiladas', medida: 'lineas', meta: 10, xp: 80 },
  { id: 'l25', texto: 'Levanta 25 hiladas', medida: 'lineas', meta: 25, xp: 160 },
  { id: 'p2k', texto: 'Suma 2000 puntos', medida: 'puntos', meta: 2000, xp: 100 },
  { id: 'p6k', texto: 'Suma 6000 puntos', medida: 'puntos', meta: 6000, xp: 200 },
  { id: 'j2', texto: 'Termina 2 partidas', medida: 'partidas', meta: 2, xp: 60 },
  { id: 'j4', texto: 'Termina 4 partidas', medida: 'partidas', meta: 4, xp: 120 },
  { id: 'c1', texto: 'Haz una hornada completa', medida: 'cuartetos', meta: 1, xp: 150 },
]

export const diaDe = (f: Date): string => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`

/** Tres encargos de medidas distintas, iguales para todos en la misma fecha. */
export function encargosDe(fecha: Date): Encargo[] {
  let semilla = [...diaDe(fecha)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const restantes = [...POZO]
  const elegidos: Encargo[] = []
  while (elegidos.length < 3) {
    semilla = (semilla * 1103515245 + 12345) >>> 0
    const [e] = restantes.splice(semilla % restantes.length, 1)
    if (!elegidos.some((x) => x.medida === e.medida)) elegidos.push(e)
  }
  return elegidos
}

export interface Avance {
  dia: string
  valores: Record<Medida, number>
  pagados: string[]
}

export function leerAvance(a: Almacen, fecha = new Date()): Avance {
  const g = a.leer<Avance | null>('encargos', null)
  const dia = diaDe(fecha)
  return g?.dia === dia ? g : { dia, valores: { lineas: 0, puntos: 0, partidas: 0, cuartetos: 0 }, pagados: [] }
}

/** Anota una partida y paga, una sola vez, los encargos que queden cumplidos. */
export function anotarEncargos(a: Almacen, p: Partidilla, fecha = new Date()): Encargo[] {
  const avance = leerAvance(a, fecha)
  avance.valores.lineas += p.lineas
  avance.valores.puntos += p.puntos
  avance.valores.cuartetos += p.cuartetos
  avance.valores.partidas += 1
  const nuevos = encargosDe(fecha).filter((e) => !avance.pagados.includes(e.id) && avance.valores[e.medida] >= e.meta)
  avance.pagados.push(...nuevos.map((e) => e.id))
  a.guardar('encargos', avance)
  if (nuevos.length) sumarXp(a, nuevos.reduce((n, e) => n + e.xp, 0), fecha)
  return nuevos
}
