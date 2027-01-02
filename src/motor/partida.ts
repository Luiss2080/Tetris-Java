/** Reloj de paso fijo sobre un Juego: gravedad, fijado, metas y grabación. */
import type { Reparto } from './aleatorio'
import { Juego, type Fijacion } from './juego'
import { MODOS, msPorFila, type Modo } from './modos'

export const PASO_MS = 1000 / 60
const GRACIA_MS = 500
const MAX_REINICIOS = 15

export type Accion =
  | 'izq' | 'der' | 'abajo' | 'rotar' | 'rotarInv' | 'caida' | 'reserva'
  | { x: number; rot: number }
  | { escombro: number; hueco: number }

export type Evento =
  | { tipo: 'mover' | 'rotar' | 'caida' | 'reserva' | 'escombro' }
  | { tipo: 'fijada'; fijacion: Fijacion; combo: number }
  | { tipo: 'nivel'; nivel: number }
  | { tipo: 'fin'; ganada: boolean }

/** Meta de un nivel de campaña: cuánto hay que levantar, en cuánto tiempo y sobre cuánto escombro. */
export interface Obra {
  tipo: 'lineas' | 'puntos' | 'cuartetos'
  valor: number
  limiteMs: number
  escombro: number
}

export interface Config {
  obra?: Obra
  modo: Modo
  semilla: number
  reparto: Reparto
  nivelInicial: number
  fijadoInmediato: boolean
}

export class Partida {
  readonly juego: Juego
  readonly grabacion: [number, Accion][] = []
  paso = 0
  piezas = 0
  combo = 0
  mejorCombo = 0
  cuartetos = 0
  barridos = 0
  fin: { ganada: boolean } | null = null
  private caidaMs = 0
  private graciaMs = 0
  private reinicios = 0
  private eventos: Evento[] = []
  readonly config: Config

  constructor(config: Config) {
    this.config = config
    this.juego = new Juego(config.semilla, config.reparto)
    // El escombro de salida se apoya en el suelo, con huecos distintos en cada fila.
    for (let i = 0; i < (config.obra?.escombro ?? 0); i++) this.juego.recibirEscombro(1, config.semilla + i * 3)
  }

  /** Cuánto se lleva hecho de la meta del nivel de campaña. */
  get avanceObra(): number {
    const tipo = this.config.obra?.tipo
    return tipo === 'puntos' ? this.juego.puntuacion : tipo === 'cuartetos' ? this.cuartetos : this.juego.lineas
  }

  get tiempoMs(): number {
    return this.paso * PASO_MS
  }

  get nivel(): number {
    const sube = MODOS[this.config.modo].sube ? Math.floor(this.juego.lineas / 10) : 0
    return this.config.nivelInicial + sube
  }

  aplicar(accion: Accion): Evento[] {
    if (this.fin) return []
    this.grabacion.push([this.paso, accion])
    const j = this.juego
    if (typeof accion === 'object') {
      if ('escombro' in accion) {
        j.recibirEscombro(accion.escombro, accion.hueco)
        this.eventos.push({ tipo: 'escombro' })
      } else {
        const destino = { ...j.actual, x: accion.x, rot: accion.rot }
        if (j.cabe(destino)) j.actual = destino
        this.alFijar(j.caer())
      }
    } else if (accion === 'caida') {
      this.eventos.push({ tipo: 'caida' })
      this.alFijar(j.caer())
    } else if (accion === 'abajo') {
      if (j.puedeBajar()) {
        j.bajar()
        this.caidaMs = 0
      } else if (this.config.fijadoInmediato) this.alFijar(j.fijar())
    } else if (accion === 'reserva') {
      if (j.reservar()) {
        this.reiniciarReloj()
        this.eventos.push({ tipo: 'reserva' })
      }
    } else {
      const giro = accion === 'rotar' || accion === 'rotarInv'
      const hecho = giro ? j.rotar(accion === 'rotar' ? 1 : -1) : accion === 'izq' ? j.moverIzquierda() : j.moverDerecha()
      if (hecho) {
        this.eventos.push({ tipo: giro ? 'rotar' : 'mover' })
        if (this.reinicios < MAX_REINICIOS) {
          this.graciaMs = 0
          this.reinicios++
        }
      }
    }
    this.comprobarFin()
    return this.vaciar()
  }

  avanzar(): Evento[] {
    if (this.fin) return []
    this.paso++
    const j = this.juego
    if (!j.puedeBajar()) {
      this.graciaMs += PASO_MS
      this.caidaMs += PASO_MS
      const tope = this.config.fijadoInmediato ? msPorFila(this.nivel) : GRACIA_MS
      const reloj = this.config.fijadoInmediato ? this.caidaMs : this.graciaMs
      if (reloj >= tope) this.alFijar(j.fijar())
    } else {
      this.caidaMs += PASO_MS
      if (this.caidaMs >= msPorFila(this.nivel)) {
        this.caidaMs = 0
        this.graciaMs = 0
        j.bajar()
      }
    }
    this.comprobarFin()
    return this.vaciar()
  }

  private reiniciarReloj(): void {
    this.caidaMs = 0
    this.graciaMs = 0
    this.reinicios = 0
  }

  private alFijar(fijacion: Fijacion | null): void {
    if (!fijacion) return
    const antes = this.nivel
    const n = fijacion.filas.length
    this.piezas++
    this.combo = n ? this.combo + 1 : 0
    this.mejorCombo = Math.max(this.mejorCombo, this.combo)
    if (n >= 4) this.cuartetos++
    this.reiniciarReloj()
    this.eventos.push({ tipo: 'fijada', fijacion, combo: this.combo })
    if (this.nivel > antes) this.eventos.push({ tipo: 'nivel', nivel: this.nivel })
  }

  private comprobarFin(): void {
    const info = MODOS[this.config.modo]
    const j = this.juego
    let ganada: boolean | null = null
    const { obra } = this.config
    if (obra && this.avanceObra >= obra.valor) ganada = true
    else if (obra && (j.terminado || this.tiempoMs >= obra.limiteMs)) ganada = false
    else if (info.metaLineas && j.lineas >= info.metaLineas) ganada = true
    else if (info.limiteMs && this.tiempoMs >= info.limiteMs) ganada = true
    else if (j.terminado && this.config.modo === 'zen') {
      j.despejar()
      this.barridos++
    } else if (j.terminado) ganada = false
    if (ganada !== null) this.terminar(ganada)
  }

  /** Cierra la partida (también la usa el duelo cuando cae el rival). */
  terminar(ganada: boolean): void {
    if (this.fin) return
    this.fin = { ganada }
    this.eventos.push({ tipo: 'fin', ganada })
  }

  vaciar(): Evento[] {
    return this.eventos.splice(0)
  }
}
