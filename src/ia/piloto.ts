/** Convierte la decisión del piloto en pulsaciones, una cada cierto intervalo. */
import type { Azar } from '../motor/aleatorio'
import { PASO_MS, type Accion, type Evento, type Partida } from '../motor/partida'
import type { Movimiento } from './buscar'
import { decidir, type NivelIA } from './niveles'

/** Siguiente pulsación para llevar la pieza actual hasta el destino. */
export function siguienteAccion(partida: Partida, destino: Movimiento): Accion {
  const { actual } = partida.juego
  if (actual.rot !== destino.rot) {
    return (actual.rot + 3) % 4 === destino.rot ? 'rotarInv' : 'rotar'
  }
  if (actual.x > destino.x) return 'izq'
  if (actual.x < destino.x) return 'der'
  return 'caida'
}

export class Piloto {
  private objetivo: Movimiento | null = null
  private pieza = -1
  private espera = 0
  private intentos = 0
  nivel: NivelIA
  /** Piezas por segundo que intenta colocar. */
  velocidad: number
  private azar: Azar

  constructor(nivel: NivelIA, velocidad: number, azar: Azar = Math.random) {
    this.nivel = nivel
    this.velocidad = velocidad
    this.azar = azar
  }

  avanzar(partida: Partida): Evento[] {
    if (partida.fin) return []
    this.espera -= PASO_MS
    if (this.espera > 0) return []
    // Unas cinco pulsaciones por pieza de media.
    this.espera = 1000 / (this.velocidad * 5)
    if (this.pieza !== partida.piezas || !this.objetivo) {
      this.pieza = partida.piezas
      this.intentos = 0
      this.objetivo = decidir(partida.juego, this.nivel, this.azar)
      if (!this.objetivo) return partida.aplicar('caida')
    }
    const meta = this.objetivo
    if (meta.reserva && partida.juego.puedeReservar) return partida.aplicar('reserva')
    // Si algo le estorba el camino, coloca directamente (como la versión original).
    if (++this.intentos > 16) return partida.aplicar({ x: meta.x, rot: meta.rot })
    return partida.aplicar(siguienteAccion(partida, meta))
  }
}
