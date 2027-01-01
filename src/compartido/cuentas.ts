/** Roles, forma de un usuario y validaciones comunes a la web y la API. */
export const ROLES = ['jugador', 'moderador', 'administrador'] as const
export type Rol = (typeof ROLES)[number]

export const NOMBRE_ROL: Record<Rol, string> = { jugador: 'Jugador', moderador: 'Moderador', administrador: 'Administrador' }

/** Cada rol incluye lo que puede el anterior. */
export const puede = (rol: Rol, minimo: Rol): boolean => ROLES.indexOf(rol) >= ROLES.indexOf(minimo)

export interface Usuario {
  id: number
  nombre: string
  correo: string
  rol: Rol
}

export const REGLA_CLAVE = 'Entre 8 y 72 caracteres, con al menos una letra y un número.'
export const REGLA_NOMBRE = 'Entre 3 y 24 letras, números, espacios, puntos o guiones.'

export const errorNombre = (v: string): string | null =>
  /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,22}[\p{L}\p{N}.]$/u.test(v.trim()) ? null : REGLA_NOMBRE

export const errorCorreo = (v: string): string | null =>
  v.length <= 190 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Escribe un correo válido.'

export const errorClave = (v: string): string | null =>
  v.length >= 8 && v.length <= 72 && /\p{L}/u.test(v) && /\d/.test(v) ? null : REGLA_CLAVE
