import { describe, expect, it } from 'vitest'
import { responder, type Fuente } from '../chat/conocimiento'
import { corregir } from '../chat/corregir'
import { avanzar, modoPara } from '../chat/guia'
import { AJUSTES_BASE } from '../persistencia/ajustes'
import { almacenMemoria } from '../persistencia/almacen'
import { anotarRecord } from '../persistencia/records'

const fuente = (): Fuente => ({ ajustes: AJUSTES_BASE, almacen: almacenMemoria() })

describe('chat de Tito', () => {
  it('lee los controles configurados', () => {
    const f = fuente()
    f.ajustes = { ...AJUSTES_BASE, controles: { ...AJUSTES_BASE.controles, reserva: 'KeyV' } }
    expect(responder('¿qué teclas uso?', f).texto).toContain('Guardar pieza: V')
  })

  it('cuenta el récord real del modo preguntado', () => {
    const f = fuente()
    anotarRecord(f.almacen, 'ultra', { puntos: 1200, lineas: 9, tiempoMs: 120000, nivel: 1, fecha: '2027-01-01' }, true)
    expect(responder('modo ultra', f).texto).toContain('puntos')
    expect(responder('modo ultra', f).texto).not.toContain('Aún no')
  })

  it('responde preguntas frecuentes y reconoce lo que no sabe', () => {
    expect(responder('¿es gratis?', fuente()).texto).toContain('Nada')
    expect(responder('zzz', fuente()).opciones?.length).toBeGreaterThan(0)
  })

  it('entiende erratas y las funciones nuevas', () => {
    expect(corregir('contorles')).toBe('controles')
    expect(responder('que conrtoles hay', fuente()).texto).toContain('Guardar pieza')
    expect(responder('¿cómo va la campaña?', fuente()).enlaces?.[0].ruta).toBe('/campana')
    expect(responder('tengo daltonismo', fuente()).enlaces?.[0].ruta).toBe('/opciones')
  })

  it('recorre la guía y permite corregir una respuesta', () => {
    let a = avanzar('guia:inicio', [])
    for (const [i, v] of ['Un rato', 'Correr', 'Nada'].entries()) a = avanzar(`guia:${i}:${v}`, a.datos)
    expect(a.respuesta.enlaces?.[0].ruta).toBe('/jugar/sprint')
    a = avanzar('guia:editar:1', a.datos)
    a = avanzar('guia:1:Competir', a.datos)
    expect(a.respuesta.enlaces?.[0].ruta).toBe('/jugar/duelo')
  })

  it('elige el modo según el tiempo', () => {
    expect(modoPara(['Dos minutos', 'Aguantar'])).toBe('ultra')
    expect(modoPara(['Sin apuro', 'Aguantar'])).toBe('zen')
  })
})
