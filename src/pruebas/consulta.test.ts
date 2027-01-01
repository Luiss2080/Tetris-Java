import { describe, expect, it } from 'vitest'
import { consultar, MUROS } from '../paginas/portada/consulta'
import { TIPOS } from '../motor/piezas'

describe('pregúntale al maestro', () => {
  it('opina sobre las siete piezas en todos los muros', () => {
    for (const muro of MUROS) for (const t of TIPOS) expect(consultar(muro, t)?.pieza.tipo).toBe(t)
  })

  it('no modifica el muro de práctica', () => {
    const antes = JSON.stringify(MUROS[0])
    consultar(MUROS[0], 'I')
    expect(JSON.stringify(MUROS[0])).toBe(antes)
  })
})
