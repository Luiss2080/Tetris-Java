/** Alta, edición, suspensión y baja de cuentas desde el panel. */
import type { FastifyInstance } from 'fastify'
import { errorClave, errorCorreo, errorNombre, ROLES, type Rol } from '../../../src/compartido/cuentas'
import type { Contexto } from '../../contexto'
import { exigir, texto } from '../../errores'
import { auditar, exigirPermiso, idDe } from '../../panel/acceso'
import { cifrarClave } from '../../seguridad/claves'

export async function rutasJugadores(app: FastifyInstance, contexto: Contexto) {
  const { base } = contexto

  /** Valida nombre, correo y rol; solo un administrador reparte roles de gestión. */
  async function datos(cuerpo: unknown, autorRol: Rol, id: number) {
    const nombre = texto(cuerpo, 'nombre').trim()
    const correo = texto(cuerpo, 'correo').trim().toLowerCase()
    const rol = ROLES.find((r) => r === texto(cuerpo, 'rol'))
    const fallo = errorNombre(nombre) ?? errorCorreo(correo)
    exigir(!fallo, 400, fallo ?? '')
    exigir(rol, 400, 'Ese rol no existe.')
    const repetido = await base.una('SELECT id FROM usuarios WHERE (correo = ? OR nombre = ?) AND id <> ?', [correo, nombre, id])
    exigir(!repetido, 409, 'Ese correo o ese nombre ya están en uso.')
    return { nombre, correo, rol, autorRol }
  }

  const existente = async (id: number) => {
    const u = await base.una<{ id: number; nombre: string; rol: Rol }>('SELECT id, nombre, rol FROM usuarios WHERE id = ?', [id])
    exigir(u, 404, 'Ese usuario no existe.')
    return u
  }

  app.get<{ Params: { id: string } }>('/api/panel/jugadores/:id', async (peticion) => {
    await exigirPermiso(contexto, peticion, 'jugadores.ver')
    const { id } = await existente(idDe(peticion.params.id))
    const marcas = await base.filas<{ categoria: string; partidas: number; puntos: number }>(
      'SELECT categoria, COUNT(*) AS partidas, MAX(puntos) AS puntos FROM puntuaciones WHERE usuario_id = ? AND oculta = 0 GROUP BY categoria ORDER BY categoria',
      [id],
    )
    return { marcas }
  })

  app.post('/api/panel/jugadores', async (peticion, respuesta) => {
    const autor = await exigirPermiso(contexto, peticion, 'jugadores.gestionar')
    const d = await datos(peticion.body, autor.rol, 0)
    exigir(d.rol === 'jugador' || autor.rol === 'administrador', 403, 'Solo un administrador crea cuentas de gestión.')
    const clave = texto(peticion.body, 'clave')
    const fallo = errorClave(clave)
    exigir(!fallo, 400, fallo ?? '')
    const { insertId } = await base.ejecutar('INSERT INTO usuarios (nombre, correo, clave_hash, rol) VALUES (?, ?, ?, ?)', [d.nombre, d.correo, await cifrarClave(clave), d.rol])
    await auditar(contexto, autor, 'crear', 'jugadores', insertId, `${d.nombre} (${d.rol})`)
    return respuesta.code(201).send({ id: insertId })
  })

  app.patch<{ Params: { id: string }; Body: { bloqueado?: unknown } }>('/api/panel/jugadores/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'jugadores.gestionar')
    const actual = await existente(idDe(peticion.params.id))
    const d = await datos(peticion.body, autor.rol, actual.id)
    const bloqueado = peticion.body?.bloqueado === true
    exigir(autor.rol === 'administrador' || (actual.rol === 'jugador' && d.rol === 'jugador'), 403, 'Solo un administrador cambia cuentas de gestión.')
    exigir(actual.id !== autor.id || (d.rol === actual.rol && !bloqueado), 409, 'No puedes cambiar tu propio rol ni suspenderte.')
    await base.ejecutar('UPDATE usuarios SET nombre = ?, correo = ?, rol = ?, bloqueado = ? WHERE id = ?', [d.nombre, d.correo, d.rol, bloqueado, actual.id])
    if (bloqueado) await base.ejecutar('DELETE FROM sesiones WHERE usuario_id = ?', [actual.id])
    await auditar(contexto, autor, 'editar', 'jugadores', actual.id, `${d.nombre} (${d.rol}${bloqueado ? ', suspendida' : ''})`)
    return { ok: true }
  })

  app.delete<{ Params: { id: string } }>('/api/panel/jugadores/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'jugadores.gestionar')
    const actual = await existente(idDe(peticion.params.id))
    exigir(actual.id !== autor.id, 409, 'No puedes borrar tu propia cuenta desde el panel.')
    exigir(autor.rol === 'administrador' || actual.rol === 'jugador', 403, 'Solo un administrador borra cuentas de gestión.')
    await base.ejecutar('DELETE FROM usuarios WHERE id = ?', [actual.id])
    await auditar(contexto, autor, 'borrar', 'jugadores', actual.id, actual.nombre)
    return { ok: true }
  })
}
