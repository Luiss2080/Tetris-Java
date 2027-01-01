/** Textos legibles para las celdas y fichas del panel. */
import { NOMBRE_ROL, type Rol } from '../compartido/cuentas'
import { METRICAS } from '../compartido/panel'

const ZONA = 'America/La_Paz'
const MODOS: Record<string, string> = { maraton: 'Maratón', sprint: 'Sprint', ultra: 'Ultra', duelo: 'Duelo', reto: 'Reto' }
const ACCIONES: Record<string, string> = { crear: 'Alta', editar: 'Cambio', anular: 'Anulación', borrar: 'Borrado' }
export const ENTIDADES: Record<string, string> = {
  jugadores: 'Jugadores', marcas: 'Marcas', reto: 'Reto diario', logros: 'Logros', roles: 'Roles', ajustes: 'Ajustes',
}

export const texto = (v: unknown): string => String(v ?? '')
export const num = (v: unknown): string => Number(v ?? 0).toLocaleString('es-BO')
export const modo = (v: unknown): string => MODOS[texto(v)] ?? texto(v)
export const rol = (v: unknown): string => NOMBRE_ROL[v as Rol] ?? texto(v)
export const accion = (v: unknown): string => ACCIONES[texto(v)] ?? texto(v)
export const entidad = (v: unknown): string => ENTIDADES[texto(v)] ?? texto(v)
export const metrica = (v: unknown): string => METRICAS[v as keyof typeof METRICAS] ?? texto(v)

export const dia = (v: unknown): string => {
  const s = texto(v)
  // Las fechas sin hora no deben moverse de día al cambiar de zona.
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.split('-').reverse().join('/') : new Date(s).toLocaleDateString('es-BO', { timeZone: ZONA, day: '2-digit', month: '2-digit', year: 'numeric' })
}

export const momento = (v: unknown): string =>
  new Date(texto(v)).toLocaleString('es-BO', { timeZone: ZONA, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })

export const duracion = (ms: unknown): string => {
  const s = Math.round(Number(ms ?? 0) / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const OPCIONES_MODO = Object.entries(MODOS)
export const HOY = (): string => new Date(Date.now() - 4 * 3_600_000).toISOString().slice(0, 10)
