/** Cada permiso de la matriz, rol por rol: sin él la API responde 403 y con él deja pasar. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { asignable, LISTA_PERMISOS, ROLES_CONFIGURABLES, type Permiso, type RolConfigurable } from '../../src/compartido/panel'
import { HAY_BASE, montarBanco, type Banco } from './banco'

type Cliente = Awaited<ReturnType<Banco['registrado']>>
type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE'

/** Una petición que solo pide ese permiso. El identificador 999999 no existe: pasar el control da 404. */
const PRUEBA: Record<Exclude<Permiso, 'roles.gestionar'>, [Metodo, string, object?]> = {
  'jugadores.ver': ['GET', '/api/panel/listas/jugadores'],
  'jugadores.gestionar': ['DELETE', '/api/panel/jugadores/999999'],
  'marcas.ver': ['GET', '/api/panel/listas/marcas'],
  'marcas.moderar': ['DELETE', '/api/panel/marcas/999999'],
  'reto.ver': ['GET', '/api/panel/listas/reto'],
  'reto.gestionar': ['DELETE', '/api/panel/retos/2000-01-01'],
  'logros.ver': ['GET', '/api/panel/listas/logros'],
  'logros.gestionar': ['DELETE', '/api/panel/logros/999999'],
  'obras.ver': ['GET', '/api/panel/listas/obras'],
  'obras.gestionar': ['DELETE', '/api/panel/obras/999999'],
  'auditoria.ver': ['GET', '/api/panel/listas/auditoria'],
  'ajustes.gestionar': ['PUT', '/api/panel/ajustes', {}],
  'juego.clasificar': ['POST', '/api/partidas', { categoria: 'ultra' }],
  'juego.reto': ['POST', '/api/partidas', { categoria: 'reto' }],
  'juego.sincronizar': ['GET', '/api/progreso'],
}

describe.skipIf(!HAY_BASE)('Matriz de permisos', () => {
  let banco: Banco
  let admin: Cliente
  const cuentas = {} as Record<RolConfigurable, Cliente>
  let original: Record<RolConfigurable, Permiso[]>

  beforeAll(async () => {
    banco = await montarBanco()
    await banco.base.ejecutar('DELETE FROM retos')
    admin = await banco.registrado('jefa')
    await banco.base.ejecutar("UPDATE usuarios SET rol = 'administrador' WHERE id = ?", [admin.id])
    for (const rol of ROLES_CONFIGURABLES) {
      cuentas[rol] = await banco.registrado(`cuenta-${rol}`)
      await banco.base.ejecutar('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, cuentas[rol].id])
    }
    original = (await admin.pedir<{ matriz: Record<RolConfigurable, Permiso[]> }>('GET', '/api/panel/roles')).datos.matriz
  })
  afterAll(async () => {
    if (!banco) return
    for (const rol of ROLES_CONFIGURABLES) await admin.pedir('PUT', `/api/panel/roles/${rol}`, { permisos: original[rol] })
    await banco.cerrar()
  })

  const dar = async (rol: RolConfigurable, permisos: Permiso[]) =>
    (await admin.pedir('PUT', `/api/panel/roles/${rol}`, { permisos })).estado

  for (const rol of ROLES_CONFIGURABLES) {
    for (const permiso of LISTA_PERMISOS) {
      if (permiso === 'roles.gestionar' || !asignable(rol, permiso)) {
        it(`no deja asignar ${permiso} a ${rol}`, async () => expect(await dar(rol, [permiso])).toBe(400))
        continue
      }
      it(`${rol}: ${permiso} se aplica en la API`, async () => {
        const [metodo, url, cuerpo] = PRUEBA[permiso]
        expect(await dar(rol, [])).toBe(200)
        expect((await cuentas[rol].pedir(metodo, url, cuerpo)).estado).toBe(403)
        expect(await dar(rol, [permiso])).toBe(200)
        expect((await cuentas[rol].pedir(metodo, url, cuerpo)).estado).not.toBe(403)
      })
    }
  }

  it('solo el administrador toca la matriz y no hay otros roles configurables', async () => {
    for (const rol of ROLES_CONFIGURABLES) {
      expect((await cuentas[rol].pedir('PUT', `/api/panel/roles/${rol}`, { permisos: [] })).estado).toBe(403)
    }
    expect((await admin.pedir('PUT', '/api/panel/roles/administrador', { permisos: [] })).estado).toBe(404)
  })
})
