import { describe, expect, it } from 'vitest'
import { ajustesSeguros } from '../cuenta/sincronizar'
import { cerrarSesion } from '../juego/cierre'
import { Sesion } from '../juego/sesion'
import { Partida } from '../motor/partida'
import { AJUSTES_BASE, guardarPerfil, MAX_PERFILES } from '../persistencia/ajustes'
import { almacenMemoria } from '../persistencia/almacen'
import { anotarNivel, desbloqueado, estrellasDe, leerCampania, NIVELES, obraDe } from '../taller/campania'
import { rangoDe, umbral } from '../taller/rango'
import { ESTADISTICAS_BASE } from '../persistencia/progreso'

const config = { modo: 'maraton' as const, semilla: 4, reparto: 'bolsa' as const, nivelInicial: 1, fijadoInmediato: false }

describe('campaña', () => {
  it('abre cada nivel al superar el anterior y guarda la mejor marca', () => {
    const a = almacenMemoria()
    expect(desbloqueado(NIVELES[1], leerCampania(a))).toBe(false)
    anotarNivel(a, 'c1', 2)
    expect(anotarNivel(a, 'c1', 1)).toBe(2)
    expect(desbloqueado(NIVELES[1], leerCampania(a))).toBe(true)
  })

  it('la dificultad cambia el tiempo y la velocidad', () => {
    const suave = obraDe(NIVELES[4], 'tranquilo')
    const dura = obraDe(NIVELES[4], 'exigente')
    expect(suave.obra.limiteMs).toBeGreaterThan(dura.obra.limiteMs)
    expect(suave.nivelInicial).toBeLessThan(dura.nivelInicial)
  })

  it('pone el escombro de salida y pierde al agotarse el tiempo', () => {
    const p = new Partida({ ...config, obra: { tipo: 'lineas', valor: 99, limiteMs: 100, escombro: 3 } })
    expect(p.juego.rejilla.slice(-3).every((fila) => fila.filter(Boolean).length === 9)).toBe(true)
    for (let i = 0; i < 10; i++) p.avanzar()
    expect(p.fin).toEqual({ ganada: false })
  })

  it('reparte estrellas según el tiempo usado', () => {
    expect([estrellasDe(true, 50, 100), estrellasDe(true, 70, 100), estrellasDe(true, 99, 100), estrellasDe(false, 1, 100)]).toEqual([3, 2, 1, 0])
  })

  it('al cerrar un nivel ganado anota estrellas sin tocar los récords', () => {
    const a = almacenMemoria()
    const sesion = new Sesion('maraton', AJUSTES_BASE, undefined, 4, { obra: { tipo: 'puntos', valor: 0, limiteMs: 1000, escombro: 0 }, nivelInicial: 1 })
    sesion.paso()
    const r = cerrarSesion(sesion, a, '2027-01-01T12:00:00Z', 'c1')
    expect(r.estrellas).toBe(3)
    expect(r.puesto).toBeNull()
    expect(leerCampania(a)).toEqual({ c1: 3 })
  })

  it('sube de rango con la experiencia', () => {
    expect(rangoDe(ESTADISTICAS_BASE).nombre).toBe('Peón')
    expect(rangoDe({ ...ESTADISTICAS_BASE, lineas: umbral(2) / 10 }).indice).toBe(2)
  })
})

describe('perfiles de ajustes', () => {
  it('guarda como mucho cinco, sin anidarse, y reemplaza el del mismo nombre', () => {
    let perfiles = AJUSTES_BASE.perfiles
    for (const nombre of ['a', 'b', 'c', 'd', 'e', 'f', 'f']) perfiles = guardarPerfil({ ...AJUSTES_BASE, perfiles }, nombre)
    expect(perfiles.map((p) => p.nombre)).toEqual(['b', 'c', 'd', 'e', 'f'])
    expect(perfiles).toHaveLength(MAX_PERFILES)
    expect(perfiles[0].ajustes).not.toHaveProperty('perfiles')
  })

  it('descarta perfiles con forma inválida al llegar de la cuenta', () => {
    const r = ajustesSeguros({ perfiles: [{ nombre: 'ok', ajustes: { tema: 'cal', intruso: 1 } }, { nombre: 3 }, null] })
    expect(r.perfiles).toEqual([{ nombre: 'ok', ajustes: { tema: 'cal' } }])
  })
})
