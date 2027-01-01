/** Porte de TableroRotacionWallKickTest.java. */
import { describe, expect, it } from 'vitest'
import { juegoCon } from './util'

describe('rotación con empujones', () => {
  it('la L se empuja lejos del borde izquierdo', () => {
    const j = juegoCon('L', { x: -1, y: 5, rot: 1 })
    expect(j.cabe({ ...j.actual, rot: 2 })).toBe(false)
    expect(j.rotar()).toBe(true)
    expect(j.actual).toMatchObject({ rot: 2, x: 0, y: 5 })
  })

  it('no se desplaza si la rotación ya cabe', () => {
    const j = juegoCon('T', { x: 4, y: 5 })
    expect(j.rotar()).toBe(true)
    expect(j.actual).toMatchObject({ rot: 1, x: 4, y: 5 })
  })

  it('la O rota pegada al borde sin moverse', () => {
    const j = juegoCon('O', { x: -1, y: 5 })
    expect(j.rotar()).toBe(true)
    expect(j.actual.x).toBe(-1)
  })

  it('no atraviesa bloques vecinos', () => {
    const j = juegoCon('L', { x: -1, y: 5, rot: 1 })
    for (let y = 3; y <= 6; y++) for (let x = 0; x <= 3; x++) j.rejilla[y][x] = 1
    expect(j.rotar()).toBe(false)
    expect(j.actual.rot).toBe(1)
  })
})
