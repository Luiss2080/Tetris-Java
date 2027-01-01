import { describe, expect, it } from 'vitest'
import { AJUSTES_BASE, cargarAjustes, guardarAjustes, reasignar } from '../persistencia/ajustes'
import { almacenMemoria } from '../persistencia/almacen'
import { actualizarEstadisticas, leerEstadisticas } from '../persistencia/progreso'
import { anotarRecord, leerRecords } from '../persistencia/records'

const marca = { puntos: 100, lineas: 1, tiempoMs: 1000, nivel: 1, fecha: '2027-01-01' }

describe('persistencia', () => {
  it('completa los ajustes guardados con los valores de base', () => {
    const a = almacenMemoria()
    guardarAjustes(a, { ...AJUSTES_BASE, tema: 'cal' })
    expect(cargarAjustes(a).tema).toBe('cal')
    a.guardar('ajustes', { controles: { izq: 'KeyA' } })
    expect(cargarAjustes(a).controles).toMatchObject({ izq: 'KeyA', der: 'ArrowRight' })
  })

  it('al reasignar una tecla ocupada, las intercambia', () => {
    const c = reasignar(AJUSTES_BASE.controles, 'izq', 'ArrowRight')
    expect(c.izq).toBe('ArrowRight')
    expect(c.der).toBe('ArrowLeft')
  })

  it('ordena los récords y el sprint solo cuenta si se completa', () => {
    const a = almacenMemoria()
    anotarRecord(a, 'maraton', marca, false)
    expect(anotarRecord(a, 'maraton', { ...marca, puntos: 500 }, false)).toBe(1)
    expect(anotarRecord(a, 'sprint', marca, false)).toBeNull()
    anotarRecord(a, 'sprint', marca, true)
    anotarRecord(a, 'sprint', { ...marca, tiempoMs: 500 }, true)
    expect(leerRecords(a, 'sprint')[0].tiempoMs).toBe(500)
  })

  it('avisa de cada logro una sola vez', () => {
    const a = almacenMemoria()
    expect(actualizarEstadisticas(a, (e) => { e.lineas += 1 }).map((l) => l.id)).toEqual(['primera'])
    expect(actualizarEstadisticas(a, (e) => { e.lineas += 1 })).toEqual([])
    expect(leerEstadisticas(a).lineas).toBe(2)
  })
})
