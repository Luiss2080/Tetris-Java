import type { Modo } from '../motor/modos'
import type { Almacen } from './almacen'

export interface Record_ {
  puntos: number
  lineas: number
  tiempoMs: number
  nivel: number
  fecha: string
}

export const leerRecords = (a: Almacen, modo: Modo): Record_[] => a.leer<Record_[]>(`records:${modo}`, [])

/** En sprint gana el menor tiempo; en el resto, la mayor puntuación. */
const comparar = (modo: Modo) => (x: Record_, y: Record_) =>
  modo === 'sprint' ? x.tiempoMs - y.tiempoMs : y.puntos - x.puntos || y.lineas - x.lineas

export const ordenarRecords = (modo: Modo, lista: Record_[]): Record_[] => [...lista].sort(comparar(modo))

/** Guarda el resultado y devuelve su puesto (1..10) o null si no entra. */
export function anotarRecord(a: Almacen, modo: Modo, nuevo: Record_, ganada: boolean): number | null {
  if (modo === 'sprint' ? !ganada : nuevo.puntos === 0 && nuevo.lineas === 0) return null
  const lista = ordenarRecords(modo, [...leerRecords(a, modo), nuevo]).slice(0, 10)
  a.guardar(`records:${modo}`, lista)
  const puesto = lista.indexOf(nuevo)
  return puesto < 0 ? null : puesto + 1
}
