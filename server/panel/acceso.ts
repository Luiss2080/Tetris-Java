/** Permisos por rol y registro de auditoría. */
import type { FastifyRequest } from 'fastify'
import type { Usuario } from '../../src/compartido/cuentas'
import { LISTA_PERMISOS, type Permiso } from '../../src/compartido/panel'
import type { Contexto } from '../contexto'
import type { Base } from '../db/conexion'
import { ErrorHttp } from '../errores'

export async function permisosDe(base: Base, u: Usuario): Promise<Permiso[]> {
  if (u.rol === 'administrador') return LISTA_PERMISOS
  const filas = await base.filas<{ permiso: Permiso }>('SELECT permiso FROM permisos WHERE rol = ?', [u.rol])
  return filas.map((f) => f.permiso)
}

export async function exigirPermiso({ base, sesiones }: Contexto, peticion: FastifyRequest, permiso: Permiso): Promise<Usuario> {
  const u = await sesiones.exigir(peticion)
  if (!(await permisosDe(base, u)).includes(permiso)) throw new ErrorHttp(403, 'Tu cuenta no tiene permiso para esto.')
  return u
}

export async function auditar(
  { base, ahora }: Contexto, autor: Usuario, accion: string, entidad: string, referencia: string | number, detalle = '',
): Promise<void> {
  await base.ejecutar(
    'INSERT INTO auditoria (usuario_id, usuario_nombre, accion, entidad, referencia, detalle, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [autor.id, autor.nombre, accion, entidad, String(referencia).slice(0, 40), detalle.slice(0, 300), new Date(ahora())],
  )
}

export const idDe = (v: string): number => {
  const id = Number(v)
  if (!Number.isInteger(id) || id <= 0) throw new ErrorHttp(400, 'Identificador no válido.')
  return id
}
