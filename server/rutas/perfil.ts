/** Perfil propio: cambiar nombre o contraseña y borrar la cuenta. */
import type { FastifyInstance } from 'fastify'
import { errorClave, errorNombre } from '../../src/compartido/cuentas'
import type { Contexto } from '../contexto'
import { exigir, texto } from '../errores'
import { cifrarClave, comprobarClave } from '../seguridad/claves'
import { crearLimite } from '../seguridad/limite'

export async function rutasPerfil(app: FastifyInstance, { base, sesiones, ahora }: Contexto) {
  const intentos = crearLimite(8, 900_000, ahora)

  /** Las acciones delicadas piden la contraseña actual. */
  async function confirmar(id: number, clave: string) {
    exigir(intentos.intentar(String(id)), 429, 'Demasiados intentos. Espera unos minutos.')
    const fila = await base.una<{ clave_hash: string }>('SELECT clave_hash FROM usuarios WHERE id = ?', [id])
    exigir(fila && (await comprobarClave(clave, fila.clave_hash)), 403, 'La contraseña actual no es correcta.')
    intentos.olvidar(String(id))
  }

  app.get('/api/perfil', async (peticion) => {
    const u = await sesiones.exigir(peticion)
    const marcas = await base.filas<{ categoria: string; partidas: number; puntos: number }>(
      'SELECT categoria, COUNT(*) AS partidas, MAX(puntos) AS puntos FROM puntuaciones WHERE usuario_id = ? GROUP BY categoria ORDER BY categoria',
      [u.id],
    )
    return { usuario: u, marcas }
  })

  app.patch('/api/perfil', async (peticion) => {
    const u = await sesiones.exigir(peticion)
    const nombre = texto(peticion.body, 'nombre').trim()
    const fallo = errorNombre(nombre)
    exigir(!fallo, 400, fallo ?? '')
    const otro = await base.una('SELECT id FROM usuarios WHERE nombre = ? AND id <> ?', [nombre, u.id])
    exigir(!otro, 409, 'Ese nombre ya está en uso.')
    await base.ejecutar('UPDATE usuarios SET nombre = ? WHERE id = ?', [nombre, u.id])
    return { usuario: { ...u, nombre } }
  })

  app.post('/api/perfil/clave', async (peticion, respuesta) => {
    const u = await sesiones.exigir(peticion)
    const nueva = texto(peticion.body, 'nueva')
    const fallo = errorClave(nueva)
    exigir(!fallo, 400, fallo ?? '')
    await confirmar(u.id, texto(peticion.body, 'actual'))
    await base.ejecutar('UPDATE usuarios SET clave_hash = ? WHERE id = ?', [await cifrarClave(nueva), u.id])
    // Cierra las demás sesiones y renueva la de este equipo.
    await base.ejecutar('DELETE FROM sesiones WHERE usuario_id = ?', [u.id])
    await sesiones.abrir(respuesta, u.id)
    return { ok: true }
  })

  app.delete('/api/perfil', async (peticion, respuesta) => {
    const u = await sesiones.exigir(peticion)
    await confirmar(u.id, texto(peticion.body, 'clave'))
    await sesiones.cerrar(peticion, respuesta)
    await base.ejecutar('DELETE FROM usuarios WHERE id = ?', [u.id])
    return { ok: true }
  })
}
