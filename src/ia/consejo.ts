/** El maestro de obra: explica la pista y califica cada colocación. */
import type { Pieza } from '../motor/piezas'
import { apoyar, copiar, estampar, limpiarFilas, type Rejilla } from '../motor/tablero'
import { ordenar, type Movimiento } from './buscar'
import { analizar, PESOS_FINOS, puntuar, type Analisis } from './evaluar'

export function analizarMovimiento(g: Rejilla, m: Movimiento): Analisis {
  const rejilla = copiar(g)
  estampar(rejilla, apoyar(rejilla, { tipo: m.tipo, x: m.x, y: 0, rot: m.rot }))
  const lineas = limpiarFilas(rejilla).length
  return analizar(rejilla, lineas)
}

export interface Veredicto {
  nota: number
  texto: string
}

const FRASES: [number, string][] = [
  [90, 'Asiento perfecto'],
  [70, 'Buena junta'],
  [40, 'Pasable, se puede enderezar'],
  [0, 'Esa pared queda chueca'],
]

/** Puntos que resta cada unidad de diferencia con la mejor colocación. */
const RIGOR = 25

/** Nota de 0 a 100 según cuánto se aleja la colocación de la mejor posible. */
export function calificar(antes: Rejilla, puesta: Pieza): Veredicto {
  const despues = copiar(antes)
  estampar(despues, puesta)
  const lineas = limpiarFilas(despues).length
  const valor = puntuar(analizar(despues, lineas), PESOS_FINOS)
  const mejor = ordenar(antes, puesta.tipo, { pesos: PESOS_FINOS })[0]?.puntuacion ?? valor
  const nota = Math.round(Math.min(100, Math.max(0, 100 - (mejor - valor) * RIGOR)))
  return { nota, texto: (FRASES.find(([min]) => nota >= min) as [number, string])[1] }
}
