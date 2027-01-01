/** Búsqueda de la mejor colocación, opcionalmente mirando las piezas siguientes. */
import { aparecer, type Pieza, type Tipo } from '../motor/piezas'
import { ANCHO, apoyar, copiar, esValida, estampar, limpiarFilas, type Rejilla } from '../motor/tablero'
import { analizar, PESOS_CLASICOS, puntuar, type Pesos } from './evaluar'

export interface Movimiento {
  tipo: Tipo
  x: number
  y: number
  rot: number
  puntuacion: number
  reserva?: boolean
}

interface Colocacion extends Movimiento {
  rejilla: Rejilla
  lineas: number
}

const PENAL_FIN = 1000

/** Todas las colocaciones posibles de una pieza, en orden de rotación y columna. */
export function colocaciones(g: Rejilla, tipo: Tipo, pesos: Pesos, lineasPrevias = 0): Colocacion[] {
  const salida: Colocacion[] = []
  for (let rot = 0; rot < 4; rot++) {
    for (let x = -2; x < ANCHO + 2; x++) {
      const inicio: Pieza = { tipo, x, y: 0, rot }
      if (!esValida(g, inicio)) continue
      const pieza = apoyar(g, inicio)
      const rejilla = copiar(g)
      estampar(rejilla, pieza)
      const lineas = lineasPrevias + limpiarFilas(rejilla).length
      const puntuacion = puntuar(analizar(rejilla, lineas), pesos)
      salida.push({ tipo, x, y: pieza.y, rot, puntuacion, rejilla, lineas })
    }
  }
  return salida
}

export interface Opciones {
  pesos?: Pesos
  /** Piezas siguientes que se tienen en cuenta. */
  siguientes?: Tipo[]
  /** Cuántos candidatos de cada altura de búsqueda se exploran. */
  haz?: number
}

function valorar(c: Colocacion, cola: Tipo[], pesos: Pesos, haz: number): number {
  if (!cola.length) return c.puntuacion
  const [tipo, ...resto] = cola
  if (!esValida(c.rejilla, aparecer(tipo))) return c.puntuacion - PENAL_FIN
  const hijas = colocaciones(c.rejilla, tipo, pesos, c.lineas).sort((a, b) => b.puntuacion - a.puntuacion)
  if (!hijas.length) return c.puntuacion - PENAL_FIN
  return Math.max(...hijas.slice(0, resto.length ? haz : hijas.length).map((h) => valorar(h, resto, pesos, haz)))
}

/** Candidatas ordenadas de mejor a peor (a igualdad, se respeta el orden de exploración). */
export function ordenar(g: Rejilla, tipo: Tipo, opciones: Opciones = {}): Movimiento[] {
  const { pesos = PESOS_CLASICOS, siguientes = [], haz = 8 } = opciones
  let candidatas = colocaciones(g, tipo, pesos).sort((a, b) => b.puntuacion - a.puntuacion)
  if (siguientes.length) {
    candidatas = candidatas
      .slice(0, haz * 2)
      .map((c) => ({ ...c, puntuacion: valorar(c, siguientes, pesos, haz) }))
      .sort((a, b) => b.puntuacion - a.puntuacion)
  }
  return candidatas.map(({ x, y, rot, puntuacion }) => ({ tipo, x, y, rot, puntuacion }))
}

export const mejorMovimiento = (g: Rejilla, tipo: Tipo, opciones: Opciones = {}): Movimiento | null =>
  ordenar(g, tipo, opciones)[0] ?? null
