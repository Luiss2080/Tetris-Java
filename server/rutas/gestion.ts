/** Moderar marcas (moderador) y asignar roles (administrador). El panel llega en el tramo siguiente. */
import type { FastifyInstance } from 'fastify'
import { ROLES } from '../../src/compartido/cuentas'
import type { Contexto } from '../contexto'
import { exigir } from '../errores'

const idDe = (v: string): number => {
  const id = Number(v)
  exigir(Number.isInteger(id) && id > 0, 400, 'Identificador no válido.')
  return id
}

export async function rutasGestion(app: FastifyInstance, { base, sesiones }: Contexto) {
  app.patch<{ Params: { id: string }; Body: { oculta?: unknown } }>('/api/moderacion/puntuaciones/:id', async (peticion) => {
    await sesiones.exigir(peticion, 'moderador')
    const oculta = peticion.body?.oculta
    exigir(typeof oculta === 'boolean', 400, 'Indica si la marca queda oculta.')
    const { affectedRows } = await base.ejecutar('UPDATE puntuaciones SET oculta = ? WHERE id = ?', [oculta, idDe(peticion.params.id)])
    exigir(affectedRows === 1, 404, 'Esa marca no existe.')
    return { ok: true }
  })

  app.patch<{ Params: { id: string }; Body: { rol?: unknown } }>('/api/admin/usuarios/:id/rol', async (peticion) => {
    const admin = await sesiones.exigir(peticion, 'administrador')
    const id = idDe(peticion.params.id)
    const rol = ROLES.find((r) => r === peticion.body?.rol)
    exigir(rol, 400, 'Ese rol no existe.')
    exigir(id !== admin.id, 409, 'No puedes cambiar tu propio rol.')
    const { affectedRows } = await base.ejecutar('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, id])
    exigir(affectedRows === 1, 404, 'Ese usuario no existe.')
    return { ok: true }
  })
}
