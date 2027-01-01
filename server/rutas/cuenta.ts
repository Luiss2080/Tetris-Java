/** Registro, ingreso, salida, sesión actual y acceso rápido de desarrollo. */
import type { FastifyInstance } from 'fastify'
import { errorClave, errorCorreo, errorNombre, ROLES, type Usuario } from '../../src/compartido/cuentas'
import type { Contexto } from '../contexto'
import { ErrorHttp, exigir, texto } from '../errores'
import { cifrarClave, comprobarClave } from '../seguridad/claves'
import { crearLimite } from '../seguridad/limite'

const HORA = 3_600_000

export async function rutasCuenta(app: FastifyInstance, { base, sesiones, config, ahora }: Contexto) {
  const registros = crearLimite(10, HORA, ahora)
  const porCuenta = crearLimite(5, HORA / 4, ahora)
  const porIp = crearLimite(30, HORA / 4, ahora)
  // Se compara contra este hash cuando el correo no existe, para tardar lo mismo.
  const senuelo = await cifrarClave('sin-cuenta-0')

  app.post('/api/cuenta/registro', async (peticion, respuesta) => {
    exigir(registros.intentar(peticion.ip), 429, 'Demasiados registros desde aquí. Prueba más tarde.')
    const nombre = texto(peticion.body, 'nombre').trim()
    const correo = texto(peticion.body, 'correo').trim().toLowerCase()
    const clave = texto(peticion.body, 'clave')
    const fallo = errorNombre(nombre) ?? errorCorreo(correo) ?? errorClave(clave)
    exigir(!fallo, 400, fallo ?? '')
    const repetido = await base.una<{ correo: string }>('SELECT correo FROM usuarios WHERE correo = ? OR nombre = ?', [correo, nombre])
    exigir(!repetido, 409, 'Ese correo o ese nombre ya están en uso.')
    const { insertId } = await base.ejecutar('INSERT INTO usuarios (nombre, correo, clave_hash) VALUES (?, ?, ?)', [nombre, correo, await cifrarClave(clave)])
    await sesiones.abrir(respuesta, insertId)
    return respuesta.code(201).send({ usuario: { id: insertId, nombre, correo, rol: 'jugador' } satisfies Usuario })
  })

  app.post('/api/cuenta/ingresar', async (peticion, respuesta) => {
    const correo = texto(peticion.body, 'correo').trim().toLowerCase()
    const clave = texto(peticion.body, 'clave')
    const llave = `${peticion.ip}|${correo}`
    const permitido = porIp.intentar(peticion.ip) && porCuenta.intentar(llave)
    exigir(permitido, 429, 'Demasiados intentos. Espera unos minutos.')
    const fila = await base.una<Usuario & { clave_hash: string; bloqueado: number }>('SELECT id, nombre, correo, rol, clave_hash, bloqueado FROM usuarios WHERE correo = ?', [correo])
    const correcta = await comprobarClave(clave, fila?.clave_hash ?? senuelo)
    if (!fila || !correcta) throw new ErrorHttp(401, 'El correo o la contraseña no son correctos.')
    // Solo se avisa a quien acertó la clave.
    exigir(!fila.bloqueado, 403, 'Esta cuenta está suspendida. Escribe al equipo de Hornada.')
    porCuenta.olvidar(llave)
    await sesiones.abrir(respuesta, fila.id)
    const { id, nombre, rol } = fila
    return { usuario: { id, nombre, correo: fila.correo, rol } satisfies Usuario }
  })

  app.post('/api/cuenta/salir', async (peticion, respuesta) => {
    await sesiones.cerrar(peticion, respuesta)
    return { ok: true }
  })

  app.get('/api/cuenta', async (peticion) => ({ usuario: await sesiones.usuario(peticion) }))

  /** Una cuenta de demostración por rol, solo en desarrollo y desde este equipo. */
  app.get('/api/cuenta/accesos', async (peticion) => {
    const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peticion.ip)
    if (!config.accesoRapido || !config.claveDemo || !local) return { accesos: [] }
    const filas = await Promise.all(
      ROLES.map((rol) => base.una<{ correo: string }>('SELECT correo FROM usuarios WHERE es_demo = 1 AND rol = ? ORDER BY id LIMIT 1', [rol])),
    )
    return { accesos: filas.flatMap((f, i) => (f ? [{ rol: ROLES[i], correo: f.correo, clave: config.claveDemo }] : [])) }
  })
}
