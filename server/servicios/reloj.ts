/** El tiempo de juego declarado debe cuadrar con el tiempo real transcurrido. */
import type { Categoria } from '../../src/compartido/reglas'
import { exigir } from '../errores'

const MARGEN_MS = 2000

export function comprobarReloj(categoria: Categoria, juegoMs: number, realMs: number): void {
  exigir(realMs + MARGEN_MS >= juegoMs, 422, 'La partida duró menos de lo que dice.')
  // En las cortas se tolera poca pausa: así no sirve jugarlas a cámara lenta.
  const holgura = categoria === 'maraton' || categoria === 'duelo' ? 30 * 60_000 : 30_000 + juegoMs * 0.15
  exigir(realMs <= juegoMs + holgura, 422, 'La partida tardó demasiado y no puede clasificar.')
}
