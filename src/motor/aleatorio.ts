/** Azar con semilla, para que las partidas se puedan repetir exactamente. */
import { TIPOS, type Tipo } from './piezas'

export type Azar = () => number

export function crearAzar(semilla: number): Azar {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const semillaNueva = (): number => Math.floor(Math.random() * 2 ** 31)

/** 'bolsa': las siete piezas barajadas; 'puro': azar independiente (como el original). */
export type Reparto = 'bolsa' | 'puro'

export function repartidor(azar: Azar, reparto: Reparto): () => Tipo {
  let bolsa: Tipo[] = []
  return () => {
    if (reparto === 'puro') return TIPOS[Math.floor(azar() * TIPOS.length)]
    if (!bolsa.length) {
      bolsa = [...TIPOS]
      for (let i = bolsa.length - 1; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1))
        ;[bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]]
      }
    }
    return bolsa.pop() as Tipo
  }
}
