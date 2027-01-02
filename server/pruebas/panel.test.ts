import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { jugarBot } from '../../src/compartido/bot'
import type { Graficos, Lista, Resumen } from '../../src/compartido/panel'
import { fechaReto } from '../servicios/reto'
import { celdaCsv } from '../panel/listado'
import { HAY_BASE, montarBanco, type Banco } from './banco'

type Cliente = Awaited<ReturnType<Banco['registrado']>>

describe.skipIf(!HAY_BASE)('API del panel', () => {
  let banco: Banco
  let admin: Cliente
  let mod: Cliente
  let jugador: Cliente
  let marca = 0

  const conRol = async (nombre: string, rol: string) => {
    const c = await banco.registrado(nombre)
    await banco.base.ejecutar('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, c.id])
    return c
  }

  beforeAll(async () => {
    banco = await montarBanco()
    for (const tabla of ['auditoria', 'ajustes_sitio', 'retos', 'logros']) await banco.base.ejecutar(`DELETE FROM ${tabla}`)
    admin = await conRol('jefa', 'administrador')
    mod = await conRol('modera', 'moderador')
    jugador = await conRol('peon', 'jugador')
    const envio = jugarBot('ultra', 7, { piezas: 12, ritmo: 8 })
    marca = (await banco.base.ejecutar(
      `INSERT INTO puntuaciones (usuario_id, categoria, semilla, puntos, lineas, piezas, tiempo_ms, nivel, ganada, repeticion)
       VALUES (?, 'ultra', 7, 999999, 0, 12, 1000, 1, 1, ?)`,
      [jugador.id, JSON.stringify(envio)],
    )).insertId
  })
  afterAll(async () => banco?.cerrar())

  it('cierra el panel a quien no tiene permiso', async () => {
    expect((await banco.cliente()('GET', '/api/panel/resumen')).estado).toBe(401)
    expect((await jugador.pedir('GET', '/api/panel/resumen')).estado).toBe(403)
    expect((await jugador.pedir('GET', '/api/panel/listas/jugadores')).estado).toBe(403)
    expect((await mod.pedir('GET', '/api/panel/listas/auditoria')).estado).toBe(403)
    expect((await mod.pedir('PUT', '/api/panel/ajustes', { VITE_RED_X: '' })).estado).toBe(403)
    const r = await mod.pedir<Resumen>('GET', '/api/panel/resumen')
    expect(r.datos.permisos).toContain('marcas.moderar')
    expect(r.datos.conteos.auditoria).toBeUndefined()
  })

  it('entrega catorce días de actividad y el reparto por modo', async () => {
    expect((await jugador.pedir('GET', '/api/panel/graficos')).estado).toBe(403)
    const r = await admin.pedir<Graficos>('GET', '/api/panel/graficos')
    expect(r.datos.dias).toHaveLength(14)
    expect(r.datos.dias.at(-1)!.partidas).toBeGreaterThan(0)
    expect(r.datos.modos.find((m) => m.categoria === 'ultra')?.mejor).toBe(999999)
  })

  it('lista con pestañas, cifras, búsqueda y orden con lista blanca', async () => {
    const r = await admin.pedir<Lista>('GET', '/api/panel/listas/jugadores?orden=nombre&sentido=asc&porPagina=10')
    expect(r.datos.total).toBe(3)
    expect(r.datos.filas.map((f) => f.nombre)).toEqual(['jefa', 'modera', 'peon'])
    expect(r.datos.pestanas.find((p) => p.id === 'equipo')?.total).toBe(2)
    expect(r.datos.cifras).toHaveLength(4)
    // Un orden inventado se ignora y el texto con comodines se busca tal cual.
    const raro = await admin.pedir<Lista>('GET', '/api/panel/listas/jugadores?orden=clave_hash;DROP&q=%25')
    expect(raro.estado).toBe(200)
    expect(raro.datos.total).toBe(0)
    for (const vista of ['marcas', 'clasificaciones', 'reto', 'logros', 'auditoria']) {
      expect((await admin.pedir('GET', `/api/panel/listas/${vista}`)).estado).toBe(200)
    }
    expect((await admin.pedir('GET', '/api/panel/listas/constructor')).estado).toBe(404)
  })

  it('crea, edita, suspende y borra jugadores sin dejar que alguien se bloquee a sí mismo', async () => {
    const nuevo = { nombre: 'Nueva', correo: 'nueva@prueba.test', rol: 'jugador', clave: 'ladrillo123' }
    const r = await admin.pedir<{ id: number }>('POST', '/api/panel/jugadores', nuevo)
    expect(r.estado).toBe(201)
    expect((await admin.pedir('POST', '/api/panel/jugadores', nuevo)).estado).toBe(409)
    const pedir = banco.cliente()
    await pedir('POST', '/api/cuenta/ingresar', { correo: nuevo.correo, clave: nuevo.clave })
    expect((await admin.pedir('PATCH', `/api/panel/jugadores/${r.datos.id}`, { ...nuevo, bloqueado: true })).estado).toBe(200)
    expect((await pedir('GET', '/api/cuenta')).datos.usuario).toBeNull()
    expect((await pedir('POST', '/api/cuenta/ingresar', { correo: nuevo.correo, clave: nuevo.clave })).estado).toBe(403)
    expect((await admin.pedir('PATCH', `/api/panel/jugadores/${admin.id}`, { nombre: 'jefa', correo: admin.correo, rol: 'jugador' })).estado).toBe(409)
    expect((await admin.pedir('DELETE', `/api/panel/jugadores/${admin.id}`)).estado).toBe(409)
    expect((await admin.pedir('DELETE', `/api/panel/jugadores/${r.datos.id}`)).estado).toBe(200)
  })

  it('comprueba, anula y borra marcas dejando rastro', async () => {
    expect((await mod.pedir('GET', `/api/panel/marcas/${marca}`)).datos.coincide).toBe(false)
    expect((await mod.pedir('PATCH', `/api/moderacion/puntuaciones/${marca}`, { oculta: true, motivo: 'No coincide' })).estado).toBe(200)
    const r = await mod.pedir<Lista>('GET', '/api/panel/listas/marcas?pestana=anuladas')
    expect(r.datos.filas[0]).toMatchObject({ motivo: 'No coincide', oculta: 1 })
    expect((await mod.pedir('DELETE', `/api/panel/marcas/${marca}`)).estado).toBe(200)
    const a = await admin.pedir<Lista>('GET', '/api/panel/listas/auditoria?entidad=marcas')
    expect(a.datos.filas.map((f) => f.accion).sort()).toEqual(['anular', 'borrar'])
  })

  it('programa y cierra el reto del día', async () => {
    const hoy = fechaReto(banco.reloj.t)
    expect((await admin.pedir('PUT', `/api/panel/retos/${hoy}`, { titulo: 'Reto del horno', nota: '', activo: false })).estado).toBe(200)
    expect((await jugador.pedir('GET', '/api/reto')).datos).toMatchObject({ titulo: 'Reto del horno', abierto: false })
    expect((await jugador.pedir('POST', '/api/partidas', { categoria: 'reto' })).estado).toBe(409)
    expect((await admin.pedir('PUT', '/api/panel/retos/2000-01-01', { titulo: 'Pasado', nota: '' })).estado).toBe(400)
    expect((await admin.pedir('DELETE', `/api/panel/retos/${hoy}`)).estado).toBe(200)
  })

  it('crea logros propios y publica solo los activos', async () => {
    const logro = { nombre: 'Veterano', detalle: 'Juega diez partidas.', metrica: 'partidas', meta: 10 }
    const r = await admin.pedir<{ id: number }>('POST', '/api/panel/logros', logro)
    expect(r.estado).toBe(201)
    expect((await admin.pedir('POST', '/api/panel/logros', { ...logro, nombre: 'Otro', metrica: 'clave' })).estado).toBe(400)
    expect((await banco.cliente()<{ logros: unknown[] }>('GET', '/api/logros')).datos.logros).toHaveLength(1)
    await admin.pedir('PATCH', `/api/panel/logros/${r.datos.id}`, { ...logro, activo: false })
    expect((await banco.cliente()<{ logros: unknown[] }>('GET', '/api/logros')).datos.logros).toHaveLength(0)
    expect((await admin.pedir('DELETE', `/api/panel/logros/${r.datos.id}`)).estado).toBe(200)
  })

  it('guarda las redes solo si el enlace es https y permite ocultarlas', async () => {
    expect((await admin.pedir('PUT', '/api/panel/ajustes', { VITE_RED_X: 'http://x.com/a' })).estado).toBe(400)
    expect((await admin.pedir('PUT', '/api/panel/ajustes', { VITE_RED_X: 'javascript:alert(1)' })).estado).toBe(400)
    await admin.pedir('PUT', '/api/panel/ajustes', { VITE_RED_X: 'https://x.com/hornada', VITE_RED_TIKTOK: '' })
    expect((await banco.cliente()('GET', '/api/sitio')).datos.contacto).toEqual({ VITE_RED_X: 'https://x.com/hornada', VITE_RED_TIKTOK: '' })
  })

  it('cambia los permisos del moderador y los aplica al instante', async () => {
    const { datos: { matriz: datos } } = await admin.pedir<{ matriz: { moderador: string[] } }>('GET', '/api/panel/roles')
    expect((await admin.pedir('PUT', '/api/panel/roles/moderador', { permisos: ['roles.gestionar'] })).estado).toBe(400)
    await admin.pedir('PUT', '/api/panel/roles/moderador', { permisos: ['auditoria.ver'] })
    expect((await mod.pedir('GET', '/api/panel/listas/auditoria')).estado).toBe(200)
    expect((await mod.pedir('GET', '/api/panel/listas/marcas')).estado).toBe(403)
    await admin.pedir('PUT', '/api/panel/roles/moderador', { permisos: datos.moderador })
  })

  it('exporta CSV sin fórmulas ejecutables', async () => {
    const r = await banco.app.inject({ url: '/api/panel/exportar/jugadores' })
    expect(r.statusCode).toBe(401)
    expect(celdaCsv('=1+1')).toBe(`"'=1+1"`)
    expect(celdaCsv('di "hola"')).toBe('"di ""hola"""')
  })
})
