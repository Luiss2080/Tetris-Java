/** Porte de HeuristicaIATest.java más los niveles nuevos. */
import { describe, expect, it } from 'vitest'
import { mejorMovimiento } from '../ia/buscar'
import { calificar } from '../ia/consejo'
import { decidir, NIVELES_IA, type NivelIA } from '../ia/niveles'
import { Piloto } from '../ia/piloto'
import { Juego } from '../motor/juego'
import { TIPOS } from '../motor/piezas'
import { Partida } from '../motor/partida'
import { ALTO } from '../motor/tablero'
import { juegoCon } from './util'

describe('heurística', () => {
  it.each(TIPOS)('%s: encuentra una colocación válida y asentada', (tipo) => {
    const j = juegoCon(tipo)
    const m = mejorMovimiento(j.rejilla, tipo)
    expect(m).not.toBeNull()
    expect(j.cabe(m!)).toBe(true)
    expect(j.cabe({ ...m!, y: m!.y + 1 })).toBe(false)
  })

  it('prefiere completar una línea', () => {
    const j = juegoCon('O')
    j.rejilla[ALTO - 1].fill(1, 0, 8)
    const m = mejorMovimiento(j.rejilla, 'O')!
    j.actual = { ...j.actual, x: m.x, rot: m.rot }
    j.caer()
    expect(j.lineas).toBe(1)
    expect(j.puntuacion).toBe(100)
  })

  it('ejecutar el mejor movimiento fija la pieza y aparece otra arriba', () => {
    const j = new Juego(3)
    const m = mejorMovimiento(j.rejilla, j.actual.tipo)!
    j.actual = { ...j.actual, x: m.x, rot: m.rot }
    j.caer()
    expect(j.actual.y).toBe(0)
    expect(j.rejilla.flat().filter(Boolean)).toHaveLength(4)
  })

  it.each(Object.keys(NIVELES_IA) as NivelIA[])('%s devuelve una jugada', (nivel) => {
    expect(decidir(new Juego(5), nivel, () => 0.5)).not.toBeNull()
  })

  it('el arquitecto limpia muchas líneas sin perder', () => {
    const partida = new Partida({ modo: 'maraton', semilla: 11, reparto: 'bolsa', nivelInicial: 1, fijadoInmediato: false })
    const piloto = new Piloto('maestro', 20)
    while (!partida.fin && partida.piezas < 120) {
      piloto.avanzar(partida)
      partida.avanzar()
    }
    expect(partida.fin).toBeNull()
    expect(partida.juego.lineas).toBeGreaterThan(35)
  }, 30_000)

  it('califica con 100 la mejor colocación y menos una que deja huecos', () => {
    const j = juegoCon('I')
    const buena = calificar(j.rejilla, { tipo: 'I', x: 0, y: ALTO - 2, rot: 0 })
    const mala = calificar(j.rejilla, { tipo: 'S', x: 3, y: ALTO - 3, rot: 1 })
    expect(buena.nota).toBeGreaterThan(mala.nota)
    expect(mala.nota).toBeLessThan(100)
  })
})
