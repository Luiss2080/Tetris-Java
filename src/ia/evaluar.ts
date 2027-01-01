/** Heurística de puntuación de un tablero tras colocar una pieza. */
import { alturas, contarHuecos, irregularidad, type Rejilla } from '../motor/tablero'

export interface Pesos {
  altura: number
  huecos: number
  lineas: number
  irregularidad: number
  alturaMaxima: number
  extraMultiple: number
}

/** Pesos de la versión original en Java. */
export const PESOS_CLASICOS: Pesos = {
  altura: -0.5, huecos: -0.75, lineas: 2, irregularidad: -0.3, alturaMaxima: -0.8, extraMultiple: 0.5,
}

/** Pesos más finos, usados por los niveles altos. */
export const PESOS_FINOS: Pesos = {
  altura: -0.51, huecos: -0.9, lineas: 0.76, irregularidad: -0.18, alturaMaxima: -0.05, extraMultiple: 0.2,
}

export interface Analisis {
  alturaTotal: number
  huecos: number
  lineas: number
  irregularidad: number
  alturaMaxima: number
}

export function analizar(g: Rejilla, lineas: number): Analisis {
  const hs = alturas(g)
  return {
    alturaTotal: hs.reduce((a, b) => a + b, 0),
    huecos: contarHuecos(g),
    lineas,
    irregularidad: irregularidad(hs),
    alturaMaxima: Math.max(...hs),
  }
}

export function puntuar(a: Analisis, p: Pesos): number {
  let total =
    p.altura * a.alturaTotal +
    p.huecos * a.huecos +
    p.lineas * a.lineas +
    p.irregularidad * a.irregularidad +
    p.alturaMaxima * a.alturaMaxima
  if (a.lineas >= 2) total += a.lineas * p.extraMultiple
  return total
}
