import { describe, expect, it } from 'vitest'
import { buscar } from '../sitio/buscar'

describe('buscador global', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(buscar('MARATON')[0].ruta).toBe('/jugar/maraton')
  })

  it('encuentra preguntas frecuentes', () => {
    expect(buscar('sin conexión').some((r) => r.ruta === '/#preguntas')).toBe(true)
  })

  it('devuelve vacío si no hay coincidencias', () => {
    expect(buscar('zzzz')).toEqual([])
  })
})
