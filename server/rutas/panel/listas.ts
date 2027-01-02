/** Resumen del panel (contadores y avisos), listados y exportación CSV. */
import type { FastifyInstance } from 'fastify'
import { esDeJuego, type Graficos, type Resumen } from '../../../src/compartido/panel'
import type { Contexto } from '../../contexto'
import { ErrorHttp, exigir } from '../../errores'
import { exigirPermiso, permisosDe } from '../../panel/acceso'
import { graficos } from '../../panel/graficos'
import { exportar, listar, type Consulta, type Vista } from '../../panel/listado'
import { VISTAS } from '../../panel/vistas'

const vistaDe = (nombre: string): Vista => {
  if (!Object.hasOwn(VISTAS, nombre)) throw new ErrorHttp(404, 'Ese listado no existe.')
  return VISTAS[nombre]
}

const CONTEOS: Record<string, string> = {
  jugadores: 'SELECT COUNT(*) AS n FROM usuarios',
  marcas: 'SELECT COUNT(*) AS n FROM puntuaciones',
  reto: 'SELECT COUNT(*) AS n FROM retos',
  logros: 'SELECT COUNT(*) AS n FROM logros',
  obras: 'SELECT COUNT(*) AS n FROM obras',
  auditoria: 'SELECT COUNT(*) AS n FROM auditoria',
}

const AVISOS: [string, string, (n: number) => string][] = [
  ['SELECT COUNT(*) AS n FROM puntuaciones WHERE creado_en >= NOW() - INTERVAL 1 DAY', 'marcas', (n) => `${n} marcas nuevas en las últimas 24 horas`],
  ['SELECT COUNT(*) AS n FROM usuarios WHERE bloqueado = 1', 'jugadores?pestana=suspendidos', (n) => `${n} cuentas suspendidas`],
  ['SELECT IF(COUNT(*), 0, 1) AS n FROM retos WHERE fecha > DATE(UTC_TIMESTAMP() - INTERVAL 4 HOUR)', 'reto', () => 'No hay retos programados para los próximos días'],
  ["SELECT IF(COUNT(*), 0, 1) AS n FROM ajustes_sitio WHERE valor <> ''", 'ajustes', () => 'Aún no configuraste redes ni WhatsApp'],
]

export async function rutasListas(app: FastifyInstance, contexto: Contexto) {
  const { base, sesiones } = contexto

  app.get('/api/panel/resumen', async (peticion): Promise<Resumen> => {
    const u = await sesiones.exigir(peticion)
    const permisos = await permisosDe(base, u)
    exigir(permisos.some((p) => !esDeJuego(p)), 403, 'Tu cuenta no tiene permiso para el panel.')
    const conteos: Resumen['conteos'] = {}
    for (const [modulo, sql] of Object.entries(CONTEOS)) {
      if (permisos.includes(VISTAS[modulo].permiso)) conteos[modulo] = (await base.una<{ n: number }>(sql))!.n
    }
    const avisos: Resumen['avisos'] = []
    for (const [sql, ruta, texto] of AVISOS) {
      const n = Number((await base.una<{ n: number }>(sql))!.n)
      const modulo = ruta.split('?')[0]
      const permiso = modulo === 'ajustes' ? 'ajustes.gestionar' : VISTAS[modulo].permiso
      if (n && permisos.includes(permiso)) avisos.push({ texto: texto(n), ruta })
    }
    return { permisos, conteos, avisos }
  })

  app.get('/api/panel/graficos', async (peticion): Promise<Graficos> => {
    await exigirPermiso(contexto, peticion, 'marcas.ver')
    return graficos(base)
  })

  app.get<{ Params: { vista: string }; Querystring: Consulta }>('/api/panel/listas/:vista', async (peticion) => {
    const vista = vistaDe(peticion.params.vista)
    await exigirPermiso(contexto, peticion, vista.permiso)
    return listar(base, vista, peticion.query)
  })

  app.get<{ Params: { vista: string }; Querystring: Consulta }>('/api/panel/exportar/:vista', async (peticion, respuesta) => {
    const { vista: nombre } = peticion.params
    const vista = vistaDe(nombre)
    await exigirPermiso(contexto, peticion, vista.permiso)
    return respuesta
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', `attachment; filename="hornada-${nombre}.csv"`)
      .send(await exportar(base, vista, peticion.query))
  })
}
