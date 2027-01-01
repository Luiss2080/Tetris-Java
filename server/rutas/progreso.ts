/** Sincroniza progreso, récords, logros (salen de las estadísticas) y preferencias. */
import type { FastifyInstance } from 'fastify'
import { fusionar, limpiarProgreso } from '../../src/compartido/fusion'
import type { Contexto } from '../contexto'
import { exigir } from '../errores'

const MAX_AJUSTES = 4000

export async function rutasProgreso(app: FastifyInstance, { base, sesiones }: Contexto) {
  const leer = (id: number) =>
    base.una<{ datos: unknown; ajustes: Record<string, unknown> | null }>('SELECT datos, ajustes FROM progresos WHERE usuario_id = ?', [id])

  app.get('/api/progreso', async (peticion) => {
    const u = await sesiones.exigir(peticion)
    const fila = await leer(u.id)
    return { progreso: limpiarProgreso(fila?.datos), ajustes: fila?.ajustes ?? null }
  })

  app.put('/api/progreso', async (peticion) => {
    const u = await sesiones.exigir(peticion)
    const { progreso, ajustes } = (peticion.body ?? {}) as { progreso?: unknown; ajustes?: unknown }
    const fila = await leer(u.id)
    const unido = fusionar(limpiarProgreso(fila?.datos), limpiarProgreso(progreso))
    let preferencias = fila?.ajustes ?? null
    if (ajustes !== undefined) {
      const valido = !!ajustes && typeof ajustes === 'object' && !Array.isArray(ajustes) && JSON.stringify(ajustes).length <= MAX_AJUSTES
      exigir(valido, 400, 'Las preferencias no son válidas.')
      preferencias = ajustes as Record<string, unknown>
    }
    const datos = JSON.stringify(unido)
    const guardados = preferencias && JSON.stringify(preferencias)
    await base.ejecutar(
      'INSERT INTO progresos (usuario_id, datos, ajustes) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE datos = ?, ajustes = ?',
      [u.id, datos, guardados, datos, guardados],
    )
    return { progreso: unido, ajustes: preferencias }
  })
}
