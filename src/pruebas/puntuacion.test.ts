/** Porte de TableroPuntuacionYGameOverTest.java. */
import { describe, expect, it } from 'vitest'
import { ALTO, ANCHO } from '../motor/tablero'
import { juegoCon } from './util'

describe('puntuación y fin de partida', () => {
  it.each([[1, 100], [2, 300], [3, 500], [4, 800]])('%i línea(s) valen %i puntos', (lineas, puntos) => {
    const j = juegoCon('O', { x: 0 })
    for (let y = ALTO - lineas; y < ALTO; y++) j.rejilla[y].fill(1)
    j.caer()
    expect(j.puntuacion).toBe(puntos)
    expect(j.lineas).toBe(lineas)
  })

  it('no termina mientras la siguiente pieza quepa', () => {
    const j = juegoCon('O', { x: 0, y: ALTO - 2 })
    expect(j.terminado).toBe(false)
    j.caer()
    expect(j.terminado).toBe(false)
  })

  it('termina cuando la pieza nueva no cabe al aparecer', () => {
    const j = juegoCon('O', { x: 0, y: ALTO - 2 })
    for (let x = 0; x < ANCHO - 1; x++) j.rejilla[0][x] = j.rejilla[1][x] = 1
    j.caer()
    expect(j.terminado).toBe(true)
  })
})
