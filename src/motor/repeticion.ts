/** Reproduce una partida grabada: misma semilla y mismas acciones por paso. */
import { Partida, type Accion, type Config, type Evento } from './partida'

export interface Repeticion {
  config: Config
  acciones: [number, Accion][]
  pasos: number
}

export const grabar = (p: Partida): Repeticion => ({
  config: p.config,
  acciones: [...p.grabacion],
  pasos: p.paso,
})

export class Reproductor {
  readonly partida: Partida
  private indice = 0
  readonly repeticion: Repeticion

  constructor(repeticion: Repeticion) {
    this.repeticion = repeticion
    this.partida = new Partida(repeticion.config)
  }

  get acabada(): boolean {
    return !!this.partida.fin || (this.partida.paso >= this.repeticion.pasos && this.indice >= this.repeticion.acciones.length)
  }

  avanzar(): Evento[] {
    const eventos: Evento[] = []
    const { acciones } = this.repeticion
    while (this.indice < acciones.length && acciones[this.indice][0] <= this.partida.paso) {
      eventos.push(...this.partida.aplicar(acciones[this.indice++][1]))
    }
    if (!this.acabada) eventos.push(...this.partida.avanzar())
    return eventos
  }
}
