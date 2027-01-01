/** Clasificación: la mejor marca de cada jugador en una categoría. */
import type { Categoria } from '../../src/compartido/reglas'
import type { Base, Valor } from '../db/conexion'

export interface Fila {
  puesto: number
  usuarioId: number
  nombre: string
  esDemo: number
  puntos: number
  lineas: number
  tiempoMs: number
  fecha: Date
}

/** Orden fijo por categoría: nunca se arma con texto del cliente. */
const orden = (c: Categoria, t: 'p' | 'm'): string =>
  c === 'sprint' ? `${t}.tiempo_ms ASC, ${t}.id ASC` : `${t}.puntos DESC, ${t}.lineas DESC, ${t}.id ASC`

function mejores(categoria: Categoria, fecha: string | null): [string, Valor[]] {
  const filtros = ['p.categoria = ?', 'p.oculta = 0']
  const valores: Valor[] = [categoria]
  if (fecha) {
    filtros.push('p.reto_fecha = ?')
    valores.push(fecha)
  }
  if (categoria === 'sprint' || categoria === 'duelo') filtros.push('p.ganada = 1')
  const sql = `WITH mejores AS (
      SELECT p.*, ROW_NUMBER() OVER (PARTITION BY p.usuario_id ORDER BY ${orden(categoria, 'p')}) AS n
      FROM puntuaciones p WHERE ${filtros.join(' AND ')}),
    tabla AS (
      SELECT ROW_NUMBER() OVER (ORDER BY ${orden(categoria, 'm')}) AS puesto, m.usuario_id AS usuarioId, u.nombre, u.es_demo AS esDemo,
        m.puntos, m.lineas, m.tiempo_ms AS tiempoMs, m.creado_en AS fecha
      FROM mejores m JOIN usuarios u ON u.id = m.usuario_id WHERE m.n = 1 AND u.bloqueado = 0)`
  return [sql, valores]
}

export async function leerTabla(base: Base, categoria: Categoria, fecha: string | null, pagina: number, porPagina: number) {
  const [cte, valores] = mejores(categoria, fecha)
  const filas = await base.filas<Fila>(`${cte} SELECT * FROM tabla ORDER BY puesto LIMIT ? OFFSET ?`, [...valores, porPagina, (pagina - 1) * porPagina])
  const total = (await base.una<{ n: number }>(`${cte} SELECT COUNT(*) AS n FROM tabla`, valores))!.n
  return { filas, total }
}

export async function filaDe(base: Base, categoria: Categoria, fecha: string | null, usuarioId: number): Promise<Fila | null> {
  const [cte, valores] = mejores(categoria, fecha)
  return (await base.una<Fila>(`${cte} SELECT * FROM tabla WHERE usuarioId = ?`, [...valores, usuarioId])) ?? null
}

export const puestoDe = async (base: Base, categoria: Categoria, fecha: string | null, usuarioId: number): Promise<number | null> =>
  (await filaDe(base, categoria, fecha, usuarioId))?.puesto ?? null
