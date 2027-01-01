import { describe, expect, it } from 'vitest'
import { cerrarSesion } from '../juego/cierre'
import { Sesion } from '../juego/sesion'
import { ALTO } from '../motor/tablero'
import { AJUSTES_BASE } from '../persistencia/ajustes'
import { almacenMemoria } from '../persistencia/almacen'
import { leerRecords } from '../persistencia/records'

describe('sesión', () => {
  it('en el duelo, limpiar dos líneas envía una fila al rival', () => {
    const s = new Sesion('duelo', AJUSTES_BASE, undefined, 5)
    const j = s.partida.juego
    j.actual = { tipo: 'O', x: -1, y: 0, rot: 0 }
    j.rejilla[ALTO - 1].fill(1, 2)
    j.rejilla[ALTO - 2].fill(1, 2)
    s.accion('caida')
    expect(s.rival!.juego.rejilla[ALTO - 1].filter(Boolean)).toHaveLength(9)
  })

  it('califica cada pieza colocada a mano', () => {
    const s = new Sesion('maraton', AJUSTES_BASE, undefined, 5)
    s.accion('caida')
    expect(s.veredicto).not.toBeNull()
    expect(s.calificadas).toBe(1)
  })

  it('usar el piloto deja la partida fuera de los récords', () => {
    const almacen = almacenMemoria()
    const s = new Sesion('maraton', AJUSTES_BASE, undefined, 5)
    s.alternarPiloto()
    s.partida.juego.puntuacion = 900
    s.partida.terminar(false)
    expect(cerrarSesion(s, almacen).puesto).toBeNull()
    expect(leerRecords(almacen, 'maraton')).toHaveLength(0)
  })

  it('el duelo termina para ambos cuando cae uno', () => {
    const s = new Sesion('duelo', AJUSTES_BASE, undefined, 5)
    s.rival!.juego.terminado = true
    s.paso()
    expect(s.rival!.fin).toEqual({ ganada: false })
    expect(s.partida.fin).toEqual({ ganada: true })
  })
})
