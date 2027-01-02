/** Niveles especiales: alta, validación, publicación y baja; progreso de campaña en la cuenta. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { HAY_BASE, montarBanco, type Banco } from './banco'

type Cliente = Awaited<ReturnType<Banco['registrado']>>

describe.skipIf(!HAY_BASE)('Niveles de campaña', () => {
  let banco: Banco
  let admin: Cliente

  beforeAll(async () => {
    banco = await montarBanco()
    await banco.base.ejecutar('DELETE FROM obras')
    admin = await banco.registrado('jefa')
    await banco.base.ejecutar("UPDATE usuarios SET rol = 'administrador' WHERE id = ?", [admin.id])
  })
  afterAll(async () => banco?.cerrar())

  const nivel = { nombre: 'Patio nuevo', tipo: 'lineas', valor: 10, segundos: 150, gravedad: 3, escombro: 2, activo: true }

  it('valida, publica, oculta y borra', async () => {
    expect((await admin.pedir('POST', '/api/panel/obras', { ...nivel, tipo: 'oro' })).estado).toBe(400)
    expect((await admin.pedir('POST', '/api/panel/obras', { ...nivel, escombro: 40 })).estado).toBe(400)
    const r = await admin.pedir<{ id: number }>('POST', '/api/panel/obras', nivel)
    expect(r.estado).toBe(201)
    expect((await admin.pedir('POST', '/api/panel/obras', nivel)).estado).toBe(409)
    const publicos = () => banco.cliente()<{ obras: unknown[] }>('GET', '/api/obras')
    expect((await publicos()).datos.obras).toHaveLength(1)
    expect((await admin.pedir('PATCH', `/api/panel/obras/${r.datos.id}`, { ...nivel, activo: false })).estado).toBe(200)
    expect((await publicos()).datos.obras).toHaveLength(0)
    expect((await admin.pedir('DELETE', `/api/panel/obras/${r.datos.id}`)).estado).toBe(200)
    expect((await admin.pedir('DELETE', `/api/panel/obras/${r.datos.id}`)).estado).toBe(404)
  })

  it('une las estrellas de campaña sin perder las mejores', async () => {
    await admin.pedir('PUT', '/api/progreso', { progreso: { campania: { c1: 3, c2: 1 } } })
    const r = await admin.pedir<{ progreso: { campania: object; estadisticas: { estrellas: number } } }>('PUT', '/api/progreso', { progreso: { campania: { c1: 1, c2: 2, mal: 9 } } })
    expect(r.datos.progreso.campania).toEqual({ c1: 3, c2: 2 })
    expect(r.datos.progreso.estadisticas.estrellas).toBe(5)
  })
})
