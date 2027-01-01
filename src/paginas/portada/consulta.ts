/** Muro de práctica y opinión del maestro, con la misma heurística del piloto. Sin DOM. */
import { ordenar } from '../../ia/buscar'
import { analizar, PESOS_FINOS, type Analisis } from '../../ia/evaluar'
import type { Pieza, Tipo } from '../../motor/piezas'
import { ALTO, copiar, estampar, limpiarFilas, rejillaVacia, type Rejilla } from '../../motor/tablero'

const DIBUJOS = [
  ['..........', '..........', '1.........', '11....77..', '222..33333', '4444.55666'],
  ['..........', '.........1', '.......221', '33.....221', '3344..5551', '3344.66677'],
  ['..........', '..........', '..........', '.7.....6..', '77...2266.', '71.5522643'],
]

export const MUROS: Rejilla[] = DIBUJOS.map((filas) => {
  const g = rejillaVacia()
  filas.forEach((f, i) => (g[ALTO - filas.length + i] = [...f].map((c) => (c === '.' ? 0 : Number(c)))))
  return g
})

export interface Opinion {
  pieza: Pieza
  analisis: Analisis
}

/** La colocación en el puesto pedido (0 es la mejor). */
export function consultar(muro: Rejilla, tipo: Tipo, puesto = 0): Opinion | null {
  const opciones = ordenar(muro, tipo, { pesos: PESOS_FINOS })
  const m = opciones[Math.min(puesto, opciones.length - 1)]
  if (!m) return null
  const pieza = { tipo, x: m.x, y: m.y, rot: m.rot }
  const despues = copiar(muro)
  estampar(despues, pieza)
  const lineas = limpiarFilas(despues).length
  return { pieza, analisis: analizar(despues, lineas) }
}
