/** Moderar marcas (anular, restaurar, borrar) y asignar roles, con auditoría. */
import type { FastifyInstance } from 'fastify'
import { ROLES } from '../../src/compartido/cuentas'
import { modoDe, type Categoria } from '../../src/compartido/reglas'
import { verificarPartida, type Envio } from '../../src/compartido/verificar'
import type { Contexto } from '../contexto'
import { exigir } from '../errores'
import { auditar, exigirPermiso, idDe } from '../panel/acceso'

export async function rutasGestion(app: FastifyInstance, contexto: Contexto) {
  const { base, sesiones } = contexto

  const marca = async (id: number) => {
    const m = await base.una<{ id: number; jugador: string; categoria: Categoria; semilla: number; puntos: number; lineas: number; piezas: number; repeticion: string }>(
      'SELECT p.id, u.nombre AS jugador, p.categoria, p.semilla, p.puntos, p.lineas, p.piezas, p.repeticion FROM puntuaciones p JOIN usuarios u ON u.id = p.usuario_id WHERE p.id = ?',
      [id],
    )
    exigir(m, 404, 'Esa marca no existe.')
    return m
  }

  /** Vuelve a jugar la partida guardada para comprobar que todavía coincide. */
  app.get<{ Params: { id: string } }>('/api/panel/marcas/:id', async (peticion) => {
    await exigirPermiso(contexto, peticion, 'marcas.ver')
    const m = await marca(idDe(peticion.params.id))
    let coincide = false
    try {
      const r = verificarPartida(modoDe(m.categoria), m.semilla, JSON.parse(m.repeticion) as Envio)
      coincide = r.puntos === m.puntos && r.lineas === m.lineas
    } catch {
      coincide = false
    }
    return { coincide, piezas: m.piezas, semilla: m.semilla }
  })

  app.patch<{ Params: { id: string }; Body: { oculta?: unknown; motivo?: unknown } }>('/api/moderacion/puntuaciones/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'marcas.moderar')
    const oculta = peticion.body?.oculta
    exigir(typeof oculta === 'boolean', 400, 'Indica si la marca queda oculta.')
    const motivo = typeof peticion.body?.motivo === 'string' ? peticion.body.motivo.trim().slice(0, 200) : ''
    const m = await marca(idDe(peticion.params.id))
    await base.ejecutar('UPDATE puntuaciones SET oculta = ?, motivo = ? WHERE id = ?', [oculta, (oculta && motivo) || null, m.id])
    await auditar(contexto, autor, oculta ? 'anular' : 'editar', 'marcas', m.id, `${m.jugador}: ${m.puntos} puntos${oculta ? ` (${motivo || 'sin motivo'})` : ' restaurada'}`)
    return { ok: true }
  })

  app.delete<{ Params: { id: string } }>('/api/panel/marcas/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'marcas.moderar')
    const m = await marca(idDe(peticion.params.id))
    await base.ejecutar('DELETE FROM puntuaciones WHERE id = ?', [m.id])
    await auditar(contexto, autor, 'borrar', 'marcas', m.id, `${m.jugador}: ${m.puntos} puntos`)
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
    await auditar(contexto, admin, 'editar', 'jugadores', id, `rol: ${rol}`)
    return { ok: true }
  })
}
