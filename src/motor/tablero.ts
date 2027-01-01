/** Operaciones puras sobre la rejilla de 10x20 y sus métricas. */
import { celdas, TIPOS, type Pieza } from './piezas'

export const ANCHO = 10
export const ALTO = 20
/** Valor de una celda de escombro (ataque en el duelo). */
export const ESCOMBRO = TIPOS.length + 1

export type Rejilla = number[][]

export const filaVacia = (): number[] => Array<number>(ANCHO).fill(0)
export const rejillaVacia = (): Rejilla => Array.from({ length: ALTO }, filaVacia)
export const copiar = (g: Rejilla): Rejilla => g.map((f) => f.slice())

export function esValida(g: Rejilla, p: Pieza): boolean {
  return celdas(p).every(([f, c]) => c >= 0 && c < ANCHO && f < ALTO && (f < 0 || g[f][c] === 0))
}

/** Devuelve la pieza apoyada en la posición más baja posible. */
export function apoyar(g: Rejilla, p: Pieza): Pieza {
  let y = p.y
  while (esValida(g, { ...p, y: y + 1 })) y++
  return { ...p, y }
}

export function estampar(g: Rejilla, p: Pieza): void {
  const valor = TIPOS.indexOf(p.tipo) + 1
  for (const [f, c] of celdas(p)) {
    if (f >= 0 && f < ALTO && c >= 0 && c < ANCHO) g[f][c] = valor
  }
}

export const filasCompletas = (g: Rejilla): number[] =>
  g.flatMap((fila, y) => (fila.every((v) => v !== 0) ? [y] : []))

/** Elimina las filas completas (contiguas o no) y devuelve sus índices. */
export function limpiarFilas(g: Rejilla): number[] {
  const completas = filasCompletas(g)
  if (completas.length) {
    const resto = g.filter((_, y) => !completas.includes(y))
    const nuevas = Array.from({ length: completas.length }, filaVacia)
    g.splice(0, g.length, ...nuevas, ...resto)
  }
  return completas
}

export function alturas(g: Rejilla): number[] {
  return Array.from({ length: ANCHO }, (_, x) => {
    const y = g.findIndex((fila) => fila[x] !== 0)
    return y < 0 ? 0 : ALTO - y
  })
}

export function contarHuecos(g: Rejilla): number {
  let huecos = 0
  for (let x = 0; x < ANCHO; x++) {
    let techo = false
    for (let y = 0; y < ALTO; y++) {
      if (g[y][x] !== 0) techo = true
      else if (techo) huecos++
    }
  }
  return huecos
}

export const irregularidad = (hs: number[]): number =>
  hs.slice(1).reduce((suma, h, i) => suma + Math.abs(h - hs[i]), 0)
