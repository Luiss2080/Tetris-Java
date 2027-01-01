/** Aplica en orden las migraciones que faltan. */
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Base } from './conexion'

const DIR = fileURLToPath(new URL('./migraciones/', import.meta.url))

export const archivosMigracion = (): string[] => readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort()

const sentencias = (sql: string): string[] => sql.split(/;\s*$/m).map((s) => s.trim()).filter(Boolean)

export async function aplicadas(base: Base): Promise<string[]> {
  await base.ejecutar('CREATE TABLE IF NOT EXISTS migraciones (nombre VARCHAR(100) PRIMARY KEY, aplicada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)')
  return (await base.filas<{ nombre: string }>('SELECT nombre FROM migraciones ORDER BY nombre')).map((f) => f.nombre)
}

export async function migrar(base: Base): Promise<string[]> {
  const hechas = new Set(await aplicadas(base))
  const nuevas = archivosMigracion().filter((f) => !hechas.has(f))
  for (const archivo of nuevas) {
    for (const sql of sentencias(readFileSync(DIR + archivo, 'utf8'))) await base.ejecutar(sql)
    await base.ejecutar('INSERT INTO migraciones (nombre) VALUES (?)', [archivo])
  }
  return nuevas
}
