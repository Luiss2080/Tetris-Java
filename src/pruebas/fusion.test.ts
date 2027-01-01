import { describe, expect, it } from 'vitest'
import { fusionar, limpiarProgreso } from '../compartido/fusion'

const marca = (puntos: number, fecha: string) => ({ puntos, lineas: 1, tiempoMs: 1000, nivel: 1, fecha })

describe('fusión del progreso', () => {
  it('no duplica al sincronizar dos veces y conserva el mejor sprint', () => {
    const local = limpiarProgreso({ estadisticas: { partidas: 3, mejorSprintMs: 90_000 }, records: { maraton: [marca(100, 'a')] } })
    const cuenta = limpiarProgreso({ estadisticas: { partidas: 5, mejorSprintMs: 0 }, records: { maraton: [marca(300, 'b')] } })
    const una = fusionar(local, cuenta)
    expect(fusionar(local, una)).toEqual(una)
    expect(una.estadisticas.partidas).toBe(5)
    expect(una.estadisticas.mejorSprintMs).toBe(90_000)
    expect(una.records.maraton?.map((r) => r.puntos)).toEqual([300, 100])
  })

  it('descarta datos con forma incorrecta', () => {
    const limpio = limpiarProgreso({ estadisticas: { partidas: -4, lineas: 'muchas' }, records: { maraton: [{ puntos: 1 }], otro: [] } })
    expect(limpio.estadisticas.partidas).toBe(0)
    expect(limpio.estadisticas.lineas).toBe(0)
    expect(limpio.records).toEqual({ maraton: [] })
  })
})
