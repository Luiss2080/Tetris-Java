import { describe, expect, it } from 'vitest'
import { Piloto } from '../ia/piloto'
import { crearAzar, repartidor } from '../motor/aleatorio'
import { Partida, type Config } from '../motor/partida'
import { grabar, Reproductor } from '../motor/repeticion'
import { TIPOS } from '../motor/piezas'
import { ALTO } from '../motor/tablero'

const config: Config = { modo: 'maraton', semilla: 99, reparto: 'bolsa', nivelInicial: 1, fijadoInmediato: false }
const pasos = (p: Partida, n: number) => {
  for (let i = 0; i < n; i++) p.avanzar()
}

describe('partida', () => {
  it('la bolsa entrega las siete piezas antes de repetir', () => {
    const pedir = repartidor(crearAzar(4), 'bolsa')
    expect(new Set(Array.from({ length: 7 }, pedir)).size).toBe(TIPOS.length)
  })

  it('la gravedad baja una fila por segundo en el nivel 1', () => {
    const p = new Partida(config)
    pasos(p, 61)
    expect(p.juego.actual.y).toBe(1)
  })

  it('con fijado suave espera antes de fijar', () => {
    const p = new Partida(config)
    while (p.juego.puedeBajar()) p.aplicar('abajo')
    pasos(p, 20)
    expect(p.piezas).toBe(0)
    pasos(p, 15)
    expect(p.piezas).toBe(1)
  })

  it('con fijado inmediato, bajar contra el suelo fija como el original', () => {
    const p = new Partida({ ...config, fijadoInmediato: true })
    while (p.juego.puedeBajar()) p.aplicar('abajo')
    p.aplicar('abajo')
    expect(p.piezas).toBe(1)
  })

  it('la reserva solo se usa una vez por pieza', () => {
    const p = new Partida(config)
    const primera = p.juego.actual.tipo
    p.aplicar('reserva')
    expect(p.juego.reserva).toBe(primera)
    const segunda = p.juego.actual.tipo
    p.aplicar('reserva')
    expect(p.juego.actual.tipo).toBe(segunda)
  })

  it('el sprint se gana a las 40 líneas y el ultra a los dos minutos', () => {
    const sprint = new Partida({ ...config, modo: 'sprint' })
    sprint.juego.lineas = 40
    sprint.avanzar()
    expect(sprint.fin).toEqual({ ganada: true })
    const ultra = new Partida({ ...config, modo: 'ultra' })
    ultra.paso = 60 * 120
    ultra.avanzar()
    expect(ultra.fin).toEqual({ ganada: true })
  })

  it('el modo zen barre el tablero en vez de terminar', () => {
    const p = new Partida({ ...config, modo: 'zen' })
    p.juego.terminado = true
    p.avanzar()
    expect(p.fin).toBeNull()
    expect(p.barridos).toBe(1)
  })

  it('el escombro sube por abajo con un hueco', () => {
    const p = new Partida({ ...config, modo: 'duelo' })
    p.aplicar({ escombro: 2, hueco: 4 })
    expect(p.juego.rejilla[ALTO - 1].filter(Boolean)).toHaveLength(9)
    expect(p.juego.rejilla[ALTO - 2][4]).toBe(0)
  })

  it('una repetición reproduce exactamente la partida', () => {
    const original = new Partida(config)
    const piloto = new Piloto('oficial', 8)
    for (let i = 0; i < 2500 && !original.fin; i++) {
      piloto.avanzar(original)
      original.avanzar()
    }
    const copia = new Reproductor(grabar(original))
    while (!copia.acabada) copia.avanzar()
    expect(copia.partida.juego.rejilla).toEqual(original.juego.rejilla)
    expect(copia.partida.juego.puntuacion).toBe(original.juego.puntuacion)
    expect(copia.partida.piezas).toBe(original.piezas)
  })
})
