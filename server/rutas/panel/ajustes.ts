/** Redes y contacto (públicos) y matriz de permisos por rol. */
import type { FastifyInstance } from 'fastify'
import { LISTA_PERMISOS, ROL_CONFIGURABLE } from '../../../src/compartido/panel'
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
    const permisos = await base.filas<{ permiso: string }>('SELECT permiso FROM permisos WHERE rol = ?', [ROL_CONFIGURABLE])
    return { cuentas: Object.fromEntries(cuentas.map((c) => [c.rol, c.n])), moderador: permisos.map((p) => p.permiso) }
  })

  app.put<{ Body: { permisos?: unknown } }>('/api/panel/roles/moderador', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'roles.gestionar')
    const pedidos = peticion.body?.permisos
    exigir(Array.isArray(pedidos), 400, 'Indica los permisos.')
    // Gestionar roles queda reservado al administrador.
    const validos = LISTA_PERMISOS.filter((p) => p !== 'roles.gestionar' && pedidos.includes(p))
    exigir(validos.length === new Set(pedidos).size, 400, 'Hay un permiso que no se puede asignar.')
    await base.ejecutar('DELETE FROM permisos WHERE rol = ?', [ROL_CONFIGURABLE])
    for (const p of validos) await base.ejecutar('INSERT INTO permisos (rol, permiso) VALUES (?, ?)', [ROL_CONFIGURABLE, p])
    await auditar(contexto, autor, 'editar', 'roles', ROL_CONFIGURABLE, validos.join(', ') || 'sin permisos')
    return { ok: true }
  })
}
