/** Redes y contacto (públicos) y matriz de permisos por rol. */
import type { FastifyInstance } from 'fastify'
import { asignable, LISTA_PERMISOS, ROLES_CONFIGURABLES } from '../../../src/compartido/panel'
import { CAMPOS_SITIO, errorSitio, type CampoSitio } from '../../../src/compartido/sitio'
import type { Contexto } from '../../contexto'
import { exigir } from '../../errores'
import { auditar, exigirPermiso } from '../../panel/acceso'

export async function rutasAjustes(app: FastifyInstance, contexto: Contexto) {
  const { base } = contexto

  const leer = async () =>
    Object.fromEntries((await base.filas<{ clave: string; valor: string }>('SELECT clave, valor FROM ajustes_sitio')).map((f) => [f.clave, f.valor]))

  /** Solo vienen las claves guardadas: lo demás sigue saliendo del entorno de la web. */
  app.get('/api/sitio', async () => ({ contacto: await leer() }))

  app.put('/api/panel/ajustes', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'ajustes.gestionar')
    const cuerpo = (peticion.body ?? {}) as Record<string, unknown>
    const cambios: [CampoSitio, string][] = []
    for (const campo of Object.keys(CAMPOS_SITIO) as CampoSitio[]) {
      if (cuerpo[campo] === undefined) continue
      exigir(typeof cuerpo[campo] === 'string', 400, `${CAMPOS_SITIO[campo]} no es válido.`)
      const valor = (cuerpo[campo] as string).trim()
      const fallo = errorSitio(campo, valor)
      exigir(!fallo, 400, `${CAMPOS_SITIO[campo]}: ${fallo}`)
      cambios.push([campo, valor])
    }
    exigir(cambios.length, 400, 'No hay nada que guardar.')
    for (const [campo, valor] of cambios) {
      await base.ejecutar('INSERT INTO ajustes_sitio (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = ?', [campo, valor, valor])
    }
    await auditar(contexto, autor, 'editar', 'ajustes', 'contacto', cambios.map(([c]) => CAMPOS_SITIO[c]).join(', '))
    return { contacto: await leer() }
  })

  app.get('/api/panel/roles', async (peticion) => {
    await exigirPermiso(contexto, peticion, 'roles.gestionar')
    const cuentas = await base.filas<{ rol: string; n: number }>('SELECT rol, COUNT(*) AS n FROM usuarios GROUP BY rol')
    const filas = await base.filas<{ rol: string; permiso: string }>('SELECT rol, permiso FROM permisos')
    const matriz = Object.fromEntries(ROLES_CONFIGURABLES.map((r) => [r, filas.filter((f) => f.rol === r).map((f) => f.permiso)]))
    return { cuentas: Object.fromEntries(cuentas.map((c) => [c.rol, c.n])), matriz }
  })

  app.put<{ Params: { rol: string }; Body: { permisos?: unknown } }>('/api/panel/roles/:rol', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'roles.gestionar')
    const rol = ROLES_CONFIGURABLES.find((r) => r === peticion.params.rol)
    exigir(rol, 404, 'Ese rol no se puede configurar.')
    const pedidos = peticion.body?.permisos
    exigir(Array.isArray(pedidos), 400, 'Indica los permisos.')
    const validos = LISTA_PERMISOS.filter((p) => asignable(rol, p) && pedidos.includes(p))
    exigir(validos.length === new Set(pedidos).size, 400, 'Hay un permiso que no se puede asignar.')
    await base.ejecutar('DELETE FROM permisos WHERE rol = ?', [rol])
    for (const p of validos) await base.ejecutar('INSERT INTO permisos (rol, permiso) VALUES (?, ?)', [rol, p])
    await auditar(contexto, autor, 'editar', 'roles', rol, validos.join(', ') || 'sin permisos')
    return { ok: true }
  })
}
