import { Juego } from '../motor/juego'
import type { Pieza, Tipo } from '../motor/piezas'

export function juegoCon(tipo: Tipo, extra: Partial<Pieza> = {}): Juego {
  const j = new Juego(7)
  j.actual = { tipo, x: 3, y: 0, rot: 0, ...extra }
  return j
}
