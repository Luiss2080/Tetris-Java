/** Listados del panel: búsqueda, filtros, pestañas, orden y paginación con lista blanca. */
import type { Fila, Lista, Permiso } from '../../src/compartido/panel'
import type { Base, Valor } from '../db/conexion'

export interface Vista {
  permiso: Permiso
  /** Consulta fija; lo que llega del cliente solo entra como parámetro. */
  sql: string
  /** Columnas que se exportan, en orden: clave y título. */
  columnas: [string, string][]
  ordenables: string[]
  buscar: string[]
  pestanas: { id: string; nombre: string; donde?: string }[]
  filtros?: Record<string, (v: string) => [string, Valor[]] | null>
  orden: [string, 'asc' | 'desc']
  cifras: (base: Base) => Promise<Lista['cifras']>
}

export type Consulta = Partial<Record<string, string>>

const propio = <T>(objeto: Record<string, T>, clave: string): T | undefined => (Object.hasOwn(objeto, clave) ? objeto[clave] : undefined)

function condiciones(vista: Vista, q: Consulta): { donde: string[]; valores: Valor[] } {
  const donde: string[] = []
  const valores: Valor[] = []
  const texto = (q.q ?? '').trim().slice(0, 60)
  if (texto) {
    donde.push(`(${vista.buscar.map((c) => `${c} LIKE ?`).join(' OR ')})`)
    valores.push(...vista.buscar.map(() => `%${texto.replace(/[\\%_]/g, '\\$&')}%`))
  }
  for (const [nombre, valor] of Object.entries(q)) {
    const filtro = valor ? propio(vista.filtros ?? {}, nombre)?.(valor) : null
    if (filtro) {
      donde.push(filtro[0])
      valores.push(...filtro[1])
    }
  }
  return { donde, valores }
}

const dondeDe = (partes: string[]): string => (partes.length ? `WHERE ${partes.join(' AND ')}` : '')

function partes(vista: Vista, q: Consulta) {
  const { donde, valores } = condiciones(vista, q)
  const pestana = vista.pestanas.find((p) => p.id === q.pestana) ?? vista.pestanas[0]
  const orden = q.orden && vista.ordenables.includes(q.orden) ? q.orden : vista.orden[0]
  const sentido = q.sentido === 'asc' || q.sentido === 'desc' ? q.sentido : vista.orden[1]
  const conPestana = pestana.donde ? [...donde, pestana.donde] : donde
  const sql = `SELECT * FROM (${vista.sql}) AS t ${dondeDe(conPestana)} ORDER BY t.${orden} ${sentido.toUpperCase()}, t.id DESC`
  return { donde, valores, pestana, sql }
}

export async function listar(base: Base, vista: Vista, q: Consulta): Promise<Lista> {
  const { donde, valores, pestana, sql } = partes(vista, q)
  const porPagina = [10, 25, 50].includes(Number(q.porPagina)) ? Number(q.porPagina) : 10
  const sumas = vista.pestanas.map((p, i) => `COALESCE(SUM(${p.donde ?? '1'}), 0) AS c${i}`).join(', ')
  const conteo = (await base.una<Record<string, string>>(`SELECT ${sumas} FROM (${vista.sql}) AS t ${dondeDe(donde)}`, valores))!
  const pestanas = vista.pestanas.map((p, i) => ({ id: p.id, nombre: p.nombre, total: Number(conteo[`c${i}`]) }))
  const total = pestanas.find((p) => p.id === pestana.id)!.total
  const pagina = Math.min(Math.max(1, Math.trunc(Number(q.pagina)) || 1), Math.max(1, Math.ceil(total / porPagina)))
  const filas = await base.filas<Fila>(`${sql} LIMIT ? OFFSET ?`, [...valores, porPagina, (pagina - 1) * porPagina])
  return { filas, total, pagina, porPagina, pestanas, cifras: await vista.cifras(base) }
}

/** Una celda que empieza como fórmula se neutraliza para que la hoja de cálculo no la ejecute. */
export const celdaCsv = (v: unknown): string => {
  const texto = v instanceof Date ? v.toISOString() : String(v ?? '')
  return `"${(/^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto).replaceAll('"', '""')}"`
}

export async function exportar(base: Base, vista: Vista, q: Consulta): Promise<string> {
  const { valores, sql } = partes(vista, q)
  const filas = await base.filas<Fila>(`${sql} LIMIT 5000`, valores)
  const lineas = [vista.columnas.map(([, t]) => celdaCsv(t)).join(';')]
  for (const fila of filas) lineas.push(vista.columnas.map(([c]) => celdaCsv(fila[c])).join(';'))
  // La marca inicial hace que Excel respete las tildes.
  return `\uFEFF${lineas.join('\r\n')}\r\n`
}
