/** Pool pequeño de MySQL con reintento ante «Too many connections». */
import mysql, { type Pool, type PoolOptions, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise'
import type { Config } from '../config'

export type Valor = string | number | boolean | Date | null

const SATURADO = new Set(['ER_CON_COUNT_ERROR', 'ER_TOO_MANY_USER_CONNECTIONS'])
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function conReintento<T>(tarea: () => Promise<T>, intentos = 5, espera = 500): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await tarea()
    } catch (error) {
      if (i >= intentos || !SATURADO.has((error as { code?: string }).code ?? '')) throw error
      await dormir(espera * i)
    }
  }
}

export interface Base {
  filas<T>(sql: string, valores?: Valor[]): Promise<T[]>
  una<T>(sql: string, valores?: Valor[]): Promise<T | undefined>
  ejecutar(sql: string, valores?: Valor[]): Promise<ResultSetHeader>
  cerrar(): Promise<void>
}

export function abrirBase(db: Config['db'], extra: PoolOptions = {}): Base {
  const { pool: connectionLimit, ...datos } = db
  // Sin TLS, la clave pública de caching_sha2 solo se pide a un MySQL de este mismo equipo.
  const local = ['127.0.0.1', 'localhost', '::1'].includes(datos.host)
  const pool: Pool = mysql.createPool({ ...datos, connectionLimit, charset: 'utf8mb4', timezone: 'Z', allowPublicKeyRetrieval: local, ...extra })
  const filas = async <T>(sql: string, valores: Valor[] = []) =>
    (await conReintento(() => pool.query<RowDataPacket[]>(sql, valores)))[0] as T[]
  return {
    filas,
    una: async <T>(sql: string, valores?: Valor[]) => (await filas<T>(sql, valores))[0],
    ejecutar: async (sql, valores = []) => (await conReintento(() => pool.query<ResultSetHeader>(sql, valores)))[0],
    cerrar: () => pool.end(),
  }
}
