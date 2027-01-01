/** Sesiones con cookie HttpOnly; en la base solo queda el hash del token. */
import type { FastifyReply, FastifyRequest } from 'fastify'
import { puede, type Rol, type Usuario } from '../../src/compartido/cuentas'
import type { Base } from '../db/conexion'
import { ErrorHttp } from '../errores'
import { huella, tokenNuevo } from '../seguridad/claves'

export const COOKIE = 'hornada_sesion'
const DIAS = 14

export function crearSesiones(base: Base, produccion: boolean) {
  const opciones = { path: '/', httpOnly: true, sameSite: 'lax' as const, secure: produccion }

  async function usuario(peticion: FastifyRequest): Promise<Usuario | null> {
    const token = peticion.cookies[COOKIE]
    if (!token) return null
    const fila = await base.una<Usuario>(
      `SELECT u.id, u.nombre, u.correo, u.rol FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.token_hash = ? AND s.expira_en > ? AND u.bloqueado = 0`,
      [huella(token), new Date()],
    )
    return fila ?? null
  }

  return {
    usuario,
    async abrir(respuesta: FastifyReply, usuarioId: number) {
      const token = tokenNuevo()
      const expira = new Date(Date.now() + DIAS * 86_400_000)
      await base.ejecutar('DELETE FROM sesiones WHERE usuario_id = ? AND expira_en <= ?', [usuarioId, new Date()])
      await base.ejecutar('INSERT INTO sesiones (token_hash, usuario_id, expira_en) VALUES (?, ?, ?)', [huella(token), usuarioId, expira])
      respuesta.setCookie(COOKIE, token, { ...opciones, expires: expira })
    },
    async cerrar(peticion: FastifyRequest, respuesta: FastifyReply) {
      const token = peticion.cookies[COOKIE]
      if (token) await base.ejecutar('DELETE FROM sesiones WHERE token_hash = ?', [huella(token)])
      respuesta.clearCookie(COOKIE, opciones)
    },
    /** Exige sesión iniciada y, si se pide, un rol mínimo. */
    async exigir(peticion: FastifyRequest, minimo: Rol = 'jugador'): Promise<Usuario> {
      const u = await usuario(peticion)
      if (!u) throw new ErrorHttp(401, 'Inicia sesión para continuar.')
      if (!puede(u.rol, minimo)) throw new ErrorHttp(403, 'Tu cuenta no tiene permiso para esto.')
      return u
    },
  }
}

export type Sesiones = ReturnType<typeof crearSesiones>
