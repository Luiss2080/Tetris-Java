/** Estado de un tablero en juego: pieza actual, cola, reserva, puntos. */
import { crearAzar, repartidor, type Reparto } from './aleatorio'
import { aparecer, conRotacion, type Pieza, type Tipo } from './piezas'
import { ANCHO, apoyar, ESCOMBRO, esValida, estampar, filaVacia, limpiarFilas, rejillaVacia, type Rejilla } from './tablero'

/** Puntos por 0..4 líneas (escala propia del juego original). */
export const PUNTOS = [0, 100, 300, 500, 800]
/** Desplazamientos que se intentan cuando una rotación no cabe. */
const EMPUJONES = [0, -1, 1, -2, 2]

export interface Fijacion {
  pieza: Pieza
  filas: number[]
  puntos: number
}

export class Juego {
  rejilla: Rejilla = rejillaVacia()
  actual: Pieza
  cola: Tipo[] = []
  reserva: Tipo | null = null
  puedeReservar = true
  puntuacion = 0
  lineas = 0
  terminado = false
  ultima: Fijacion | null = null
  private pedir: () => Tipo

  constructor(semilla = 1, reparto: Reparto = 'bolsa') {
    this.pedir = repartidor(crearAzar(semilla), reparto)
    for (let i = 0; i < 6; i++) this.cola.push(this.pedir())
    this.actual = aparecer(this.sacar())
  }

  private sacar(): Tipo {
    this.cola.push(this.pedir())
    return this.cola.shift() as Tipo
  }

  cabe(p: Pieza): boolean {
    return esValida(this.rejilla, p)
  }

  private intentar(p: Pieza): boolean {
    if (this.terminado || !this.cabe(p)) return false
    this.actual = p
    return true
  }

  moverIzquierda = (): boolean => this.intentar({ ...this.actual, x: this.actual.x - 1 })
  moverDerecha = (): boolean => this.intentar({ ...this.actual, x: this.actual.x + 1 })
  puedeBajar = (): boolean => this.cabe({ ...this.actual, y: this.actual.y + 1 })

  /** Baja una fila; si no puede, fija la pieza y devuelve false. */
  bajar(): boolean {
    if (this.intentar({ ...this.actual, y: this.actual.y + 1 })) return true
    this.fijar()
    return false
  }

  /** Rota probando empujones laterales y, como último recurso, una fila arriba. */
  rotar(sentido: 1 | -1 = 1): boolean {
    const girada = conRotacion(this.actual, this.actual.rot + sentido)
    for (const dy of [0, -1]) {
      for (const dx of EMPUJONES) {
        if (this.intentar({ ...girada, x: this.actual.x + dx, y: this.actual.y + dy })) return true
      }
    }
    return false
  }

  fantasma(): Pieza {
    return apoyar(this.rejilla, this.actual)
  }

  caer(): Fijacion | null {
    if (this.terminado) return null
    this.actual = this.fantasma()
    return this.fijar()
  }

  /** Cambia la pieza actual por la reservada (una vez por pieza). */
  reservar(): boolean {
    if (this.terminado || !this.puedeReservar) return false
    const saliente = this.actual.tipo
    const entrante = this.reserva ?? this.sacar()
    this.reserva = saliente
    this.actual = aparecer(entrante)
    this.puedeReservar = false
    if (!this.cabe(this.actual)) this.terminado = true
    return true
  }

  fijar(): Fijacion {
    const pieza = this.actual
    estampar(this.rejilla, pieza)
    const filas = limpiarFilas(this.rejilla)
    const puntos = PUNTOS[Math.min(filas.length, 4)]
    this.puntuacion += puntos
    this.lineas += filas.length
    this.actual = aparecer(this.sacar())
    this.puedeReservar = true
    if (!this.cabe(this.actual)) this.terminado = true
    this.ultima = { pieza, filas, puntos }
    return this.ultima
  }

  /** Añade filas de escombro por abajo, con un hueco en la columna dada. */
  recibirEscombro(filas: number, hueco: number): void {
    for (let i = 0; i < filas; i++) {
      const arriba = this.rejilla.shift() ?? filaVacia()
      if (arriba.some((v) => v !== 0)) this.terminado = true
      this.rejilla.push(filaVacia().map((_, x) => (x === hueco % ANCHO ? 0 : ESCOMBRO)))
    }
    if (!this.cabe(this.actual)) this.terminado = true
  }

  /** Vacía el tablero y continúa (modo zen). */
  despejar(): void {
    this.rejilla = rejillaVacia()
    this.terminado = false
  }
}
