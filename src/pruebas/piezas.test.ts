/** Porte de PiezaTest.java. */
import { describe, expect, it } from 'vitest'
import { aparecer, celdas, conRotacion, FORMAS, TIPOS } from '../motor/piezas'

describe('piezas', () => {
  it.each(TIPOS)('%s: cada rotación ocupa exactamente cuatro celdas', (tipo) => {
    for (let rot = 0; rot < 4; rot++) expect(celdas({ tipo, x: 0, y: 0, rot })).toHaveLength(4)
  })

  it.each(TIPOS)('%s: rotar cuatro veces vuelve a la forma original', (tipo) => {
    let p = aparecer(tipo)
    for (let i = 0; i < 4; i++) p = conRotacion(p, p.rot + 1)
    expect(p.rot).toBe(0)
    expect(celdas(p)).toEqual(celdas(aparecer(tipo)))
  })

  it('la pieza O es idéntica en sus cuatro rotaciones', () => {
    for (const forma of FORMAS.O) expect(forma).toEqual(FORMAS.O[0])
  })

  it('la T tiene las cuatro orientaciones clásicas', () => {
    expect(FORMAS.T[0]).toEqual([[0, 1, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
    expect(FORMAS.T[1]).toEqual([[0, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]])
    expect(FORMAS.T[2]).toEqual([[0, 0, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]])
    expect(FORMAS.T[3]).toEqual([[0, 1, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]])
  })

  it('girar una copia no altera el original', () => {
    const original = { ...aparecer('L'), y: 4 }
    const copia = conRotacion({ ...original, x: 9, y: 15 }, 1)
    expect(copia).toMatchObject({ x: 9, y: 15, rot: 1 })
    expect(original).toMatchObject({ x: 3, y: 4, rot: 0 })
  })
})
