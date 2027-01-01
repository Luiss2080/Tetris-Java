/** Los siete tetrominós con sus cuatro rotaciones (matrices de 4x4). Sin DOM. */
export const TIPOS = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'] as const
export type Tipo = (typeof TIPOS)[number]

export interface Pieza {
  tipo: Tipo
  x: number
  y: number
  rot: number
}

const matrices = (...filas: string[]): number[][][] =>
  filas.map((r) => r.split('/').map((f) => [...f].map(Number)))

export const FORMAS: Record<Tipo, number[][][]> = {
  I: matrices('0000/1111/0000/0000', '0010/0010/0010/0010', '0000/0000/1111/0000', '0100/0100/0100/0100'),
  J: matrices('1000/1110/0000/0000', '0110/0100/0100/0000', '0000/1110/0010/0000', '0100/0100/1100/0000'),
  L: matrices('0010/1110/0000/0000', '0100/0100/0110/0000', '0000/1110/1000/0000', '1100/0100/0100/0000'),
  O: matrices('0110/0110/0000/0000', '0110/0110/0000/0000', '0110/0110/0000/0000', '0110/0110/0000/0000'),
  S: matrices('0110/1100/0000/0000', '0100/0110/0010/0000', '0000/0110/1100/0000', '1000/1100/0100/0000'),
  T: matrices('0100/1110/0000/0000', '0100/0110/0100/0000', '0000/1110/0100/0000', '0100/1100/0100/0000'),
  Z: matrices('1100/0110/0000/0000', '0010/0110/0100/0000', '0000/1100/0110/0000', '0100/1100/1000/0000'),
}

/** Posición de aparición del juego original: columna 3, fila 0. */
export const aparecer = (tipo: Tipo): Pieza => ({ tipo, x: 3, y: 0, rot: 0 })

export const conRotacion = (p: Pieza, rot: number): Pieza => ({ ...p, rot: ((rot % 4) + 4) % 4 })

/** Celdas ocupadas como pares [fila, columna] en coordenadas del tablero. */
export function celdas(p: Pieza): [number, number][] {
  const salida: [number, number][] = []
  FORMAS[p.tipo][p.rot].forEach((fila, i) =>
    fila.forEach((v, j) => {
      if (v) salida.push([p.y + i, p.x + j])
    }),
  )
  return salida
}
