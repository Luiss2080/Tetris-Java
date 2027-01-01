import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { jugarBot } from '../../src/compartido/bot'
import { modoDe, type Categoria } from '../../src/compartido/reglas'
import { PASO_MS } from '../../src/motor/partida'
import { HAY_BASE, montarBanco, type Banco } from './banco'

type Jugador = Awaited<ReturnType<Banco['registrado']>>
interface Boleto { id: string; semilla: number }
interface Tabla { total: number; filas: { nombre: string; puntos: number; puesto: number }[]; mia: { puesto: number } | null }

describe.skipIf(!HAY_BASE)('API de partidas y clasificación', () => {
  let banco: Banco
  beforeAll(async () => { banco = await montarBanco() })
  afterAll(async () => banco?.cerrar())

  async function boleto({ pedir }: Jugador, categoria: Categoria) {
    const { datos } = await pedir<Boleto>('POST', '/api/partidas', { categoria })
    return { ...datos, empezar: () => pedir('POST', `/api/partidas/${datos.id}/empezar`) }
  }

  /** Juega como lo haría la web y deja pasar el tiempo real de la partida. */
  async function jugar(jugador: Jugador, categoria: Categoria, piezas = 20) {
    const b = await boleto(jugador, categoria)
    await b.empezar()
    const envio = jugarBot(modoDe(categoria), b.semilla, { piezas })
    banco.reloj.t += envio.pasos * PASO_MS + 1000
    return { b, envio, respuesta: await jugador.pedir<{ resultado: { puntos: number }; puesto: number; error?: string }>('POST', `/api/partidas/${b.id}`, envio) }
  }

  it('calcula los puntos en el servidor e ignora los que mande el cliente', async () => {
    const ana = await banco.registrado('ana')
    const b = await boleto(ana, 'maraton')
    await b.empezar()
    const envio = jugarBot('maraton', b.semilla, { piezas: 20 })
    banco.reloj.t += envio.pasos * PASO_MS + 500
    const r = await ana.pedir<{ resultado: { puntos: number } }>('POST', `/api/partidas/${b.id}`, { ...envio, puntos: 999_999 })
    expect(r.estado).toBe(201)
    expect(r.datos.resultado.puntos).toBeLessThan(100_000)
    expect((await ana.pedir('POST', `/api/partidas/${b.id}`, envio)).estado).toBe(409)
    const tabla = await ana.pedir<Tabla>('GET', '/api/clasificacion/maraton')
    expect(tabla.datos.filas[0]).toMatchObject({ nombre: 'ana', puntos: r.datos.resultado.puntos, puesto: 1 })
    expect(tabla.datos.mia?.puesto).toBe(1)
  })

  it('rechaza partidas imposibles, ajenas o sin cuenta', async () => {
    const beto = await banco.registrado('beto')
    const otra = await banco.registrado('caro')
    const b = await boleto(beto, 'maraton')
    const envio = jugarBot('maraton', b.semilla, { piezas: 20 })
    expect((await beto.pedir('POST', `/api/partidas/${b.id}`, envio)).estado).toBe(409)
    await b.empezar()
    expect((await otra.pedir('POST', `/api/partidas/${b.id}`, envio)).estado).toBe(404)
    // Enviada al instante: no dio tiempo a jugarla.
    expect((await beto.pedir('POST', `/api/partidas/${b.id}`, envio)).estado).toBe(422)
    const c = await boleto(beto, 'maraton')
    await c.empezar()
    expect((await beto.pedir('POST', `/api/partidas/${c.id}`, { pasos: 10, acciones: [] })).estado).toBe(422)
    expect((await banco.cliente()('POST', '/api/partidas', { categoria: 'maraton' })).estado).toBe(401)
    expect((await beto.pedir('POST', '/api/partidas', { categoria: 'zen' })).estado).toBe(400)
  })

  it('no deja jugar a cámara lenta una partida corta', async () => {
    const dani = await banco.registrado('dani')
    const b = await boleto(dani, 'ultra')
    await b.empezar()
    const envio = jugarBot('ultra', b.semilla, { piezas: 20 })
    banco.reloj.t += envio.pasos * PASO_MS * 1.2 + 31_000
    expect((await dani.pedir('POST', `/api/partidas/${b.id}`, envio)).estado).toBe(422)
  })

  it('el reto usa la misma semilla para todos y admite tres intentos', async () => {
    const eli = await banco.registrado('eli')
    const fer = await banco.registrado('fer')
    const semillas = [(await boleto(eli, 'reto')).semilla, (await boleto(fer, 'reto')).semilla]
    expect(semillas[0]).toBe(semillas[1])
    for (let i = 0; i < 3; i++) expect((await jugar(eli, 'reto', 10)).respuesta.estado).toBe(201)
    expect((await eli.pedir('POST', '/api/partidas', { categoria: 'reto' })).estado).toBe(409)
    expect((await eli.pedir('GET', '/api/reto')).datos).toMatchObject({ usados: 3, intentos: 3 })
    const tabla = await eli.pedir<Tabla>('GET', '/api/clasificacion/reto')
    expect(tabla.datos.total).toBe(1)
  })

  it('solo moderadores ocultan marcas y solo administradores cambian roles', async () => {
    banco.reloj.t += 3_600_000
    const gil = await banco.registrado('gil')
    const mod = await banco.registrado('moni')
    const jefa = await banco.registrado('jefa')
    await banco.base.ejecutar("UPDATE usuarios SET rol = 'administrador' WHERE id = ?", [jefa.id])
    await jugar(gil, 'maraton')
    const { id } = (await banco.base.una<{ id: number }>('SELECT id FROM puntuaciones WHERE usuario_id = ?', [gil.id]))!
    const ocultar = (j: Jugador) => j.pedir('PATCH', `/api/moderacion/puntuaciones/${id}`, { oculta: true })
    expect((await ocultar(mod)).estado).toBe(403)
    expect((await mod.pedir('PATCH', `/api/admin/usuarios/${mod.id}/rol`, { rol: 'administrador' })).estado).toBe(403)
    expect((await jefa.pedir('PATCH', `/api/admin/usuarios/${mod.id}/rol`, { rol: 'moderador' })).estado).toBe(200)
    expect((await ocultar(mod)).estado).toBe(200)
    const tabla = await gil.pedir<Tabla>('GET', '/api/clasificacion/maraton')
    expect(tabla.datos.filas.map((f) => f.nombre)).not.toContain('gil')
  })
})
