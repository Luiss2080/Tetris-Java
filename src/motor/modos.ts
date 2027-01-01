export type Modo = 'maraton' | 'sprint' | 'ultra' | 'zen' | 'duelo'

export interface InfoModo {
  nombre: string
  lema: string
  metaLineas?: number
  limiteMs?: number
  sube: boolean
}

export const MODOS: Record<Modo, InfoModo> = {
  maraton: { nombre: 'Maratón', lema: 'El horno se calienta cada diez hiladas. Aguanta.', sube: true },
  sprint: { nombre: 'Sprint', lema: 'Cuarenta hiladas contra el reloj.', metaLineas: 40, sube: false },
  ultra: { nombre: 'Ultra', lema: 'Dos minutos para sumar todo lo posible.', limiteMs: 120_000, sube: false },
  zen: { nombre: 'Zen', lema: 'Sin prisa ni final: si se llena, se barre y sigues.', sube: false },
  duelo: { nombre: 'Duelo', lema: 'Tú contra el piloto, con las mismas piezas.', sube: true },
}

/** Milisegundos por fila según el nivel; el nivel 1 es el ritmo original (1 s). */
export const msPorFila = (nivel: number): number => Math.max(50, Math.round(1000 * 0.82 ** (nivel - 1)))
