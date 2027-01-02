/** Una sesión de juego: tu partida, el rival del duelo y el piloto. */
import type { Movimiento } from '../ia/buscar'
import { calificar, type Veredicto } from '../ia/consejo'
import { decidir } from '../ia/niveles'
import { Piloto } from '../ia/piloto'
import { semillaNueva } from '../motor/aleatorio'
import type { Modo } from '../motor/modos'
import { Partida, type Accion, type Evento, type Obra } from '../motor/partida'
import { Reproductor, type Repeticion } from '../motor/repeticion'
import { copiar, ANCHO, type Rejilla } from '../motor/tablero'
import type { Ajustes } from '../persistencia/ajustes'

/** Filas de escombro que envía cada limpieza de 0..4 líneas. */
export const ATAQUE = [0, 0, 1, 2, 4]

export interface Aviso {
  quien: 'yo' | 'rival'
  evento: Evento
}

export class Sesion {
  readonly partida: Partida
  readonly rival: Partida | null = null
  readonly reproductor: Reproductor | null = null
  private piloto: Piloto
  private pilotoRival: Piloto
  private antes: Rejilla
  private avisos: Aviso[] = []
  private pistaCache: { pieza: number; mov: Movimiento | null } = { pieza: -1, mov: null }
  automatico = false
  usoPiloto = false
  veredicto: Veredicto | null = null
  sumaNotas = 0
  calificadas = 0
  reservas = 0
  readonly ajustes: Ajustes

  constructor(modo: Modo, ajustes: Ajustes, repeticion?: Repeticion, semilla = semillaNueva(), nivel?: { obra: Obra; nivelInicial: number }) {
    this.ajustes = ajustes
    const config = { modo, semilla, reparto: ajustes.reparto, nivelInicial: ajustes.nivelInicial, fijadoInmediato: ajustes.fijadoInmediato, ...nivel }
    if (repeticion) {
      this.reproductor = new Reproductor(repeticion)
      this.partida = this.reproductor.partida
    } else this.partida = new Partida(config)
    if (modo === 'duelo' && !repeticion) this.rival = new Partida(config)
    this.piloto = new Piloto('maestro', ajustes.velocidadIA)
    this.pilotoRival = new Piloto(ajustes.nivelIA, ajustes.velocidadIA)
    this.antes = copiar(this.partida.juego.rejilla)
  }

  get modo(): Modo {
    return this.partida.config.modo
  }

  get terminada(): boolean {
    return !!this.partida.fin || !!this.reproductor?.acabada
  }

  alternarPiloto(): void {
    if (this.reproductor) return
    this.automatico = !this.automatico
    this.usoPiloto ||= this.automatico
  }

  accion(a: Accion): void {
    if (this.automatico || this.reproductor || this.terminada) return
    const reservaAntes = this.partida.juego.puedeReservar
    this.procesar('yo', this.partida.aplicar(a))
    if (a === 'reserva' && reservaAntes) this.reservas++
  }

  /** Avanza un paso fijo del reloj. */
  paso(): void {
    if (this.terminada) return
    if (this.reproductor) return this.procesar('yo', this.reproductor.avanzar())
    if (this.automatico) this.procesar('yo', this.piloto.avanzar(this.partida))
    this.procesar('yo', this.partida.avanzar())
    if (this.rival) {
      this.procesar('rival', this.pilotoRival.avanzar(this.rival))
      this.procesar('rival', this.rival.avanzar())
    }
  }

  pista(): Movimiento | null {
    const { piezas, juego } = this.partida
    if (this.pistaCache.pieza !== piezas) this.pistaCache = { pieza: piezas, mov: decidir(juego, 'maestro') }
    return this.pistaCache.mov
  }

  recoger(): Aviso[] {
    return this.avisos.splice(0)
  }

  private procesar(quien: 'yo' | 'rival', eventos: Evento[]): void {
    for (const evento of eventos) {
      this.avisos.push({ quien, evento })
      const propia = quien === 'yo' ? this.partida : this.rival!
      const otra = quien === 'yo' ? this.rival : this.partida
      if (evento.tipo === 'fijada') {
        if (quien === 'yo') this.valorar(evento.fijacion.pieza)
        const filas = ATAQUE[Math.min(evento.fijacion.filas.length, 4)]
        if (otra && filas && this.ajustes.ataques && !otra.fin) {
          const hueco = (propia.piezas * 7 + filas) % ANCHO
          this.procesar(quien === 'yo' ? 'rival' : 'yo', otra.aplicar({ escombro: filas, hueco }))
        }
      } else if (evento.tipo === 'escombro' && quien === 'yo') this.antes = copiar(this.partida.juego.rejilla)
      else if (evento.tipo === 'fin' && otra && !otra.fin) {
        otra.terminar(!evento.ganada)
        this.procesar(quien === 'yo' ? 'rival' : 'yo', otra.vaciar())
      }
    }
  }

  private valorar(pieza: Parameters<typeof calificar>[1]): void {
    if (!this.automatico && !this.reproductor && this.ajustes.nota) {
      this.veredicto = calificar(this.antes, pieza)
      this.sumaNotas += this.veredicto.nota
      this.calificadas++
    }
    this.antes = copiar(this.partida.juego.rejilla)
  }
}
