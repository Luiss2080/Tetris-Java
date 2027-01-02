/** Arma la API con sus dependencias (las pruebas pasan su propia base y su reloj). */
import cookie from '@fastify/cookie'
import Fastify from 'fastify'
import type { Config } from './config'
import type { Contexto } from './contexto'
import { correoEnArchivo, type Correo } from './correo'
import type { Base } from './db/conexion'
import { ErrorHttp } from './errores'
import { rutasClasificacion } from './rutas/clasificacion'
import { rutasCuenta } from './rutas/cuenta'
import { rutasGestion } from './rutas/gestion'
import { rutasAjustes } from './rutas/panel/ajustes'
import { rutasContenido } from './rutas/panel/contenido'
import { rutasJugadores } from './rutas/panel/jugadores'
import { rutasListas } from './rutas/panel/listas'
import { rutasObras } from './rutas/panel/obras'
import { rutasPartidas } from './rutas/partidas'
import { rutasPerfil } from './rutas/perfil'
import { rutasProgreso } from './rutas/progreso'
import { rutasRecuperacion } from './rutas/recuperacion'
import { crearSesiones } from './servicios/sesiones'

interface Dependencias {
  config: Config
  base: Base
  correo?: Correo
  ahora?: () => number
  registro?: boolean
}

export async function crearApp({ config, base, correo, ahora = Date.now, registro = false }: Dependencias) {
  const app = Fastify({ logger: registro, bodyLimit: 200_000 })
  await app.register(cookie)
  const contexto: Contexto = { config, base, ahora, correo: correo ?? correoEnArchivo(config.dirCorreos), sesiones: crearSesiones(base, config.produccion) }

  // Contra peticiones cruzadas: lo que modifica datos debe venir de la propia web.
  app.addHook('onRequest', async (peticion) => {
    const { origin } = peticion.headers
    if (peticion.method !== 'GET' && origin && origin !== config.appUrl) throw new ErrorHttp(403, 'Origen no permitido.')
  })

  app.setErrorHandler((error: Error & { statusCode?: number }, peticion, respuesta) => {
    const estado = error instanceof ErrorHttp ? error.estado : (error.statusCode ?? 500)
    if (estado >= 500) peticion.log.error(error)
    const mensaje = error instanceof ErrorHttp ? error.message : estado >= 500 ? 'Algo falló en el horno.' : 'La petición no es válida.'
    return respuesta.code(estado).send({ error: mensaje })
  })

  app.get('/api/salud', async () => {
    await base.una('SELECT 1 AS ok')
    return { estado: 'ok' }
  })

  for (const rutas of [
    rutasCuenta, rutasRecuperacion, rutasPerfil, rutasProgreso, rutasPartidas, rutasClasificacion,
    rutasGestion, rutasListas, rutasObras, rutasJugadores, rutasContenido, rutasAjustes,
  ]) {
    await app.register(async (ambito) => rutas(ambito, contexto))
  }
  return app
}
