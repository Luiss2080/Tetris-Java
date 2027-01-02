/** Permisos, métricas y formas de datos del panel, comunes a la web y la API. */
import type { Estadisticas } from '../persistencia/progreso'
import type { Rol } from './cuentas'

export const PERMISOS = {
  'jugadores.ver': 'Ver jugadores',
  'jugadores.gestionar': 'Crear, editar y borrar jugadores',
  'marcas.ver': 'Ver marcas y clasificaciones',
  'marcas.moderar': 'Anular, restaurar y borrar marcas',
  'reto.ver': 'Ver el reto diario',
  'reto.gestionar': 'Programar retos',
  'logros.ver': 'Ver logros',
  'logros.gestionar': 'Crear, editar y borrar logros',
  'obras.ver': 'Ver niveles de campaña',
  'obras.gestionar': 'Crear, editar y borrar niveles',
  'auditoria.ver': 'Consultar la auditoría',
  'ajustes.gestionar': 'Cambiar redes y contacto',
  'roles.gestionar': 'Cambiar los permisos de los roles',
  'juego.clasificar': 'Enviar marcas a la clasificación',
  'juego.reto': 'Jugar el reto diario',
  'juego.sincronizar': 'Guardar progreso y opciones en la cuenta',
} as const

export type Permiso = keyof typeof PERMISOS
export const LISTA_PERMISOS = Object.keys(PERMISOS) as Permiso[]

/** El administrador siempre lo puede todo; los demás roles se configuran. */
export const ROLES_CONFIGURABLES = ['jugador', 'moderador'] as const satisfies readonly Rol[]
export type RolConfigurable = (typeof ROLES_CONFIGURABLES)[number]

export const esDeJuego = (p: Permiso): boolean => p.startsWith('juego.')

/** Un jugador nunca entra al panel; gestionar roles queda para el administrador. */
export const asignable = (rol: Rol, p: Permiso): boolean =>
  p !== 'roles.gestionar' && (rol === 'moderador' || (rol === 'jugador' && esDeJuego(p)))

/** Estadísticas con las que se puede definir un logro nuevo. */
export const METRICAS: Partial<Record<keyof Estadisticas, string>> = {
  partidas: 'Partidas jugadas',
  lineas: 'Líneas completadas',
  piezas: 'Piezas colocadas',
  cuartetos: 'Cuartetos',
  mejorCombo: 'Mejor combo',
  mejorPuntos: 'Mejor puntaje',
  duelosGanados: 'Duelos ganados',
  reservas: 'Usos de la reserva',
  mejorZen: 'Líneas en zen',
}

export interface LogroExtra {
  id: number
  nombre: string
  detalle: string
  metrica: keyof Estadisticas
  meta: number
}

export type Fila = Record<string, string | number | boolean | null>

export interface Lista {
  filas: Fila[]
  total: number
  pagina: number
  porPagina: number
  pestanas: { id: string; nombre: string; total: number }[]
  cifras: { nombre: string; valor: string; nota: string }[]
}

export interface Resumen {
  permisos: Permiso[]
  conteos: Record<string, number>
  avisos: { texto: string; ruta: string }[]
}

export interface Graficos {
  dias: { fecha: string; partidas: number; lineas: number }[]
  modos: { categoria: string; partidas: number; mejor: number }[]
}

export const TAMANOS = [10, 25, 50]

/** Nivel de campaña creado desde el panel. */
export interface ObraPublica {
  id: number
  nombre: string
  tipo: 'lineas' | 'puntos' | 'cuartetos'
  valor: number
  segundos: number
  gravedad: number
  escombro: number
}
