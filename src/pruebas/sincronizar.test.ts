import { describe, expect, it } from 'vitest'
import { ajustesSeguros, olvidarProgresoLocal, progresoParaSubir, leerProgresoLocal } from '../cuenta/sincronizar'
import { almacenMemoria } from '../persistencia/almacen'

describe('sincronización local', () => {
  it('no sube a una cuenta el progreso de otra', () => {
    const a = almacenMemoria()
    a.guardar('estadisticas', { partidas: 4 })
    expect(progresoParaSubir(a, 1).estadisticas.partidas).toBe(4)
    a.guardar('duenio', 1)
    expect(progresoParaSubir(a, 2).estadisticas.partidas).toBe(0)
    olvidarProgresoLocal(a)
    expect(leerProgresoLocal(a).estadisticas.partidas).toBe(0)
  })

  it('solo acepta preferencias conocidas y bien formadas', () => {
    const r = ajustesSeguros({ tema: 'noche', efectos: 'alto', otra: 1, controles: { izq: 'KeyA' } })
    expect(r.tema).toBe('noche')
    expect(r.efectos).toBeUndefined()
    expect(r).not.toHaveProperty('otra')
    expect(r.controles?.izq).toBe('KeyA')
    expect(r.controles?.caida).toBe('Space')
  })
})
