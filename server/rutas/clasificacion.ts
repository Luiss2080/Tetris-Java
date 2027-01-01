/** Clasificaciones públicas, paginadas en el servidor. */
import type { FastifyInstance } from 'fastify'
import { categoriaValida } from '../../src/compartido/reglas'
import type { Contexto } from '../contexto'
import { exigir } from '../errores'
import { fechaReto } from '../servicios/reto'
import { filaDe, leerTabla } from '../servicios/tabla'

export const POR_PAGINA = 10

export async function rutasClasificacion(app: FastifyInstance, { base, sesiones, ahora }: Contexto) {
  app.get<{ Params: { categoria: string }; Querystring: { pagina?: string; fecha?: string } }>(
    '/api/clasificacion/:categoria',
    async (peticion) => {
      const { categoria } = peticion.params
      exigir(categoriaValida(categoria), 404, 'Esa clasificación no existe.')
      const pagina = Math.min(1000, Math.max(1, Math.trunc(Number(peticion.query.pagina)) || 1))
      const pedida = peticion.query.fecha ?? ''
      const fecha = categoria !== 'reto' ? null : /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? pedida : fechaReto(ahora())
      const u = await sesiones.usuario(peticion)
      const tabla = await leerTabla(base, categoria, fecha, pagina, POR_PAGINA)
      const mia = u ? await filaDe(base, categoria, fecha, u.id) : null
      return { ...tabla, pagina, porPagina: POR_PAGINA, fecha, mia }
    },
  )
}
