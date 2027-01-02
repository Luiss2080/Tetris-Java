/** Partidas clasificadas: boleto con semilla del servidor, inicio y envío que se reproduce con el motor. */
import type { FastifyInstance } from 'fastify'
import { randomBytes, randomInt } from 'node:crypto'
import { categoriaValida, INTENTOS_RETO, modoDe, type Categoria } from '../../src/compartido/reglas'
import { EnvioInvalido, leerEnvio, verificarPartida, type Resultado } from '../../src/compartido/verificar'
import { exigirPermiso } from '../panel/acceso'
import type { Contexto } from '../contexto'
import { ErrorHttp, exigir, texto } from '../errores'
import { crearLimite } from '../seguridad/limite'
import { fechaReto, semillaReto } from '../servicios/reto'
import { comprobarReloj } from '../servicios/reloj'
import { puestoDe } from '../servicios/tabla'

interface Boleto {
  categoria: Categoria
  reto_fecha: string | null
  semilla: number
  iniciado_en: Date | null
  usado_en: Date | null
}

const COLUMNAS = "categoria, DATE_FORMAT(reto_fecha, '%Y-%m-%d') AS reto_fecha, semilla, iniciado_en, usado_en"

export async function rutasPartidas(app: FastifyInstance, contexto: Contexto) {
  const { base, sesiones, config, ahora } = contexto
  const boletos = crearLimite(60, 600_000, ahora)

  const intentos = async (usuarioId: number, fecha: string): Promise<number> =>
    (await base.una<{ n: number }>('SELECT COUNT(*) AS n FROM boletos WHERE usuario_id = ? AND reto_fecha = ? AND iniciado_en IS NOT NULL', [usuarioId, fecha]))!.n

  const propio = async (id: string, usuarioId: number): Promise<Boleto> => {
    const b = await base.una<Boleto>(`SELECT ${COLUMNAS} FROM boletos WHERE id = ? AND usuario_id = ?`, [id, usuarioId])
    exigir(b, 404, 'Esa partida no existe.')
    return b
  }

  const retoDe = (fecha: string) => base.una<{ titulo: string; nota: string; activo: number }>('SELECT titulo, nota, activo FROM retos WHERE fecha = ?', [fecha])

  app.get('/api/reto', async (peticion) => {
    const u = await sesiones.usuario(peticion)
    const fecha = fechaReto(ahora())
    const usados = u ? await intentos(u.id, fecha) : 0
    const programado = await retoDe(fecha)
    return { fecha, intentos: INTENTOS_RETO, usados, titulo: programado?.titulo ?? null, nota: programado?.nota ?? '', abierto: programado?.activo !== 0 }
  })

  app.post('/api/partidas', async (peticion, respuesta) => {
    const categoria = texto(peticion.body, 'categoria', 10)
    const u = await exigirPermiso(contexto, peticion, categoria === 'reto' ? 'juego.reto' : 'juego.clasificar')
    exigir(categoriaValida(categoria), 400, 'Ese modo no tiene clasificación.')
    exigir(boletos.intentar(String(u.id)), 429, 'Demasiadas partidas seguidas. Espera un momento.')
    const fecha = categoria === 'reto' ? fechaReto(ahora()) : null
    if (fecha) {
      exigir((await retoDe(fecha))?.activo !== 0, 409, 'El reto de hoy está cerrado.')
      exigir((await intentos(u.id, fecha)) < INTENTOS_RETO, 409, 'Ya usaste tus intentos de hoy.')
    }
    const id = randomBytes(16).toString('hex')
    const semilla = fecha ? semillaReto(config.secreto, fecha) : randomInt(2 ** 31)
    // Los boletos sin usar caducan al día; borrar los recientes podría anular uno recién entregado.
    await base.ejecutar('DELETE FROM boletos WHERE usuario_id = ? AND iniciado_en IS NULL AND creado_en < ?', [u.id, new Date(ahora() - 86_400_000)])
    await base.ejecutar('INSERT INTO boletos (id, usuario_id, categoria, reto_fecha, semilla, creado_en) VALUES (?, ?, ?, ?, ?, ?)', [
      id, u.id, categoria, fecha, semilla, new Date(ahora()),
    ])
    return respuesta.code(201).send({ id, categoria, semilla })
  })

  app.post<{ Params: { id: string } }>('/api/partidas/:id/empezar', async (peticion) => {
    const u = await sesiones.exigir(peticion)
    const { id } = peticion.params
    const boleto = await propio(id, u.id)
    const { affectedRows } = await base.ejecutar('UPDATE boletos SET iniciado_en = ? WHERE id = ? AND iniciado_en IS NULL', [new Date(ahora()), id])
    exigir(affectedRows === 1, 409, 'Esa partida ya había empezado.')
    if (boleto.reto_fecha && (await intentos(u.id, boleto.reto_fecha)) > INTENTOS_RETO) {
      await base.ejecutar('UPDATE boletos SET iniciado_en = NULL WHERE id = ?', [id])
      throw new ErrorHttp(409, 'Ya usaste tus intentos de hoy.')
    }
    return { ok: true }
  })

  app.post<{ Params: { id: string } }>('/api/partidas/:id', { bodyLimit: 3_000_000 }, async (peticion, respuesta) => {
    const u = await sesiones.exigir(peticion)
    const { id } = peticion.params
    const boleto = await propio(id, u.id)
    exigir(boleto.iniciado_en && !boleto.usado_en, 409, 'Esa partida no se puede enviar.')
    // Se gasta antes de verificar: un boleto sirve para un solo envío.
    const { affectedRows } = await base.ejecutar('UPDATE boletos SET usado_en = ? WHERE id = ? AND usado_en IS NULL', [new Date(ahora()), id])
    exigir(affectedRows === 1, 409, 'Esa partida ya se envió.')
    let resultado: Resultado
    let jugadas: string
    try {
      const envio = leerEnvio(peticion.body)
      resultado = verificarPartida(modoDe(boleto.categoria), boleto.semilla, envio)
      jugadas = JSON.stringify(envio)
    } catch (error) {
      if (error instanceof EnvioInvalido) throw new ErrorHttp(422, error.message)
      throw error
    }
    comprobarReloj(boleto.categoria, resultado.tiempoMs, ahora() - boleto.iniciado_en.getTime())
    const { puntos, lineas, piezas, tiempoMs, nivel, ganada } = resultado
    if (puntos || lineas) {
      await base.ejecutar(
        `INSERT INTO puntuaciones (usuario_id, categoria, reto_fecha, semilla, puntos, lineas, piezas, tiempo_ms, nivel, ganada, repeticion, creado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.id, boleto.categoria, boleto.reto_fecha, boleto.semilla, puntos, lineas, piezas, tiempoMs, nivel, ganada, jugadas, new Date(ahora())],
      )
    }
    return respuesta.code(201).send({ resultado, puesto: await puestoDe(base, boleto.categoria, boleto.reto_fecha, u.id) })
  })
}
