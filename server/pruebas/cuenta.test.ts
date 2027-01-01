import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { HAY_BASE, montarBanco, type Banco } from './banco'

describe.skipIf(!HAY_BASE)('API de cuentas', () => {
  let banco: Banco
  beforeAll(async () => { banco = await montarBanco() })
  afterAll(async () => banco?.cerrar())

  it('registra, reconoce la sesión y sale; la clave no queda en claro', async () => {
    const { pedir, id } = await banco.registrado('ana')
    expect((await pedir('GET', '/api/cuenta')).datos.usuario).toMatchObject({ nombre: 'ana', rol: 'jugador' })
    const fila = await banco.base.una<{ clave_hash: string }>('SELECT clave_hash FROM usuarios WHERE id = ?', [id])
    expect(fila?.clave_hash).toMatch(/^scrypt\$/)
    await pedir('POST', '/api/cuenta/salir')
    expect((await pedir('GET', '/api/cuenta')).datos.usuario).toBeNull()
  })

  it('valida los datos y no admite duplicados ni roles pedidos por el cliente', async () => {
    const pedir = banco.cliente()
    expect((await pedir('POST', '/api/cuenta/registro', { nombre: 'x', correo: 'x@p.test', clave: 'ladrillo123' })).estado).toBe(400)
    expect((await pedir('POST', '/api/cuenta/registro', { nombre: 'Beto', correo: 'b@p.test', clave: 'corta' })).estado).toBe(400)
    expect((await pedir('POST', '/api/cuenta/registro', { nombre: 'ana', correo: 'otra@p.test', clave: 'ladrillo123' })).estado).toBe(409)
    const r = await pedir<{ usuario: { rol: string } }>('POST', '/api/cuenta/registro', { nombre: 'Beto', correo: 'b@p.test', clave: 'ladrillo123', rol: 'administrador' })
    expect(r.datos.usuario.rol).toBe('jugador')
  })

  it('frena el ingreso tras cinco fallos, aunque luego la clave sea correcta', async () => {
    const { correo } = await banco.registrado('carla')
    const pedir = banco.cliente()
    for (let i = 0; i < 5; i++) expect((await pedir('POST', '/api/cuenta/ingresar', { correo, clave: 'mala12345' })).estado).toBe(401)
    expect((await pedir('POST', '/api/cuenta/ingresar', { correo, clave: 'ladrillo123' })).estado).toBe(429)
    banco.reloj.t += 16 * 60_000
    expect((await pedir('POST', '/api/cuenta/ingresar', { correo, clave: 'ladrillo123' })).estado).toBe(200)
  })

  it('rechaza peticiones de otro origen', async () => {
    const r = await banco.cliente()('POST', '/api/cuenta/salir', {}, { origin: 'https://otro.sitio' })
    expect(r.estado).toBe(403)
  })

  it('recupera la contraseña con un enlace de un solo uso y la misma respuesta', async () => {
    const { pedir, correo } = await banco.registrado('diego')
    const anonimo = banco.cliente()
    const si = await anonimo('POST', '/api/cuenta/recuperar', { correo })
    const no = await anonimo('POST', '/api/cuenta/recuperar', { correo: 'nadie@prueba.test' })
    expect(no).toEqual(si)
    expect(banco.correos).toHaveLength(1)
    const token = banco.correos[0].cuerpo.match(/restablecer#([\w-]+)/)![1]
    const guardado = await banco.base.una<{ token_hash: string }>('SELECT token_hash FROM recuperaciones')
    expect(guardado?.token_hash).not.toContain(token)
    expect((await anonimo('POST', '/api/cuenta/restablecer', { token, clave: 'nuevaclave9' })).estado).toBe(200)
    expect((await anonimo('POST', '/api/cuenta/restablecer', { token, clave: 'otraclave99' })).estado).toBe(400)
    // Las sesiones abiertas se cierran.
    expect((await pedir('GET', '/api/cuenta')).datos.usuario).toBeNull()
    expect((await anonimo('POST', '/api/cuenta/ingresar', { correo, clave: 'nuevaclave9' })).estado).toBe(200)
  })

  it('no acepta un enlace vencido', async () => {
    const { correo } = await banco.registrado('elena')
    const pedir = banco.cliente()
    await pedir('POST', '/api/cuenta/recuperar', { correo })
    const token = banco.correos.at(-1)!.cuerpo.match(/restablecer#([\w-]+)/)![1]
    banco.reloj.t += 31 * 60_000
    expect((await pedir('POST', '/api/cuenta/restablecer', { token, clave: 'nuevaclave9' })).estado).toBe(400)
  })

  it('cambia nombre y contraseña y da de baja pidiendo la clave actual', async () => {
    banco.reloj.t += 3_600_000
    const { pedir } = await banco.registrado('fabio')
    expect((await pedir('PATCH', '/api/perfil', { nombre: 'ana' })).estado).toBe(409)
    expect((await pedir('PATCH', '/api/perfil', { nombre: 'Fabio B.' })).estado).toBe(200)
    expect((await pedir('POST', '/api/perfil/clave', { actual: 'mala12345', nueva: 'otraclave99' })).estado).toBe(403)
    expect((await pedir('POST', '/api/perfil/clave', { actual: 'ladrillo123', nueva: 'otraclave99' })).estado).toBe(200)
    expect((await pedir('DELETE', '/api/perfil', { clave: 'otraclave99' })).estado).toBe(200)
    expect((await pedir('GET', '/api/perfil')).estado).toBe(401)
  })

  it('sincroniza el progreso sin duplicar', async () => {
    const { pedir } = await banco.registrado('gabi')
    const progreso = { estadisticas: { partidas: 2, lineas: 10 }, records: { maraton: [{ puntos: 500, lineas: 5, tiempoMs: 9000, nivel: 1, fecha: '2027-01-01' }] } }
    await pedir('PUT', '/api/progreso', { progreso, ajustes: { tema: 'noche' } })
    await pedir('PUT', '/api/progreso', { progreso })
    const r = await pedir<{ progreso: { estadisticas: { partidas: number }; records: { maraton: unknown[] } }; ajustes: { tema: string } }>('GET', '/api/progreso')
    expect(r.datos.progreso.estadisticas.partidas).toBe(2)
    expect(r.datos.progreso.records.maraton).toHaveLength(1)
    expect(r.datos.ajustes.tema).toBe('noche')
    expect((await banco.cliente()('GET', '/api/progreso')).estado).toBe(401)
  })
})
