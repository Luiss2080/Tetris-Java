/** Porte de TableroColisionTest.java. */
import { describe, expect, it } from 'vitest'
import { FORMAS, TIPOS } from '../motor/piezas'
import { ALTO, ANCHO, esValida, rejillaVacia } from '../motor/tablero'
import { juegoCon } from './util'

describe('colisiones', () => {
  it('la O no sale por la izquierda', () => {
    const j = juegoCon('O', { x: -1 })
    expect(j.moverIzquierda()).toBe(false)
    expect(j.actual.x).toBe(-1)
  })

  it('la O no sale por la derecha', () => {
    const j = juegoCon('O', { x: 7 })
    expect(j.moverDerecha()).toBe(false)
    expect(j.actual.x).toBe(7)
  })

  it('en el fondo, bajar fija la pieza', () => {
    const j = juegoCon('O', { x: 0, y: ALTO - 2 })
    expect(j.bajar()).toBe(false)
    expect(j.rejilla[ALTO - 1][1]).not.toBe(0)
    expect(j.rejilla[ALTO - 1][2]).not.toBe(0)
  })

  it('solo chocan las celdas realmente ocupadas', () => {
    const j = juegoCon('J', { x: 3, y: 5 })
    j.rejilla[5][4] = 1
    expect(j.cabe(j.actual)).toBe(true)
    j.rejilla[5][4] = 0
    j.rejilla[6][4] = 1
    expect(j.cabe(j.actual)).toBe(false)
  })

  it('todas las piezas y rotaciones respetan el borde derecho', () => {
    for (const tipo of TIPOS) {
      for (let rot = 0; rot < 4; rot++) {
        const maxColumna = Math.max(...FORMAS[tipo][rot].map((f) => f.lastIndexOf(1)))
        const x = ANCHO - 1 - maxColumna
        expect(esValida(rejillaVacia(), { tipo, rot, x, y: 0 })).toBe(true)
        expect(esValida(rejillaVacia(), { tipo, rot, x: x + 1, y: 0 })).toBe(false)
      }
    }
  })
})
