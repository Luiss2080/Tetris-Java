/** Correo simulado: en desarrollo cada mensaje se escribe en un archivo. */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export interface Mensaje {
  para: string
  asunto: string
  cuerpo: string
}

export type Correo = (m: Mensaje) => Promise<void>

export const correoEnArchivo = (directorio: string): Correo => async ({ para, asunto, cuerpo }) => {
  await mkdir(directorio, { recursive: true })
  const nombre = `${new Date().toISOString().replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 6)}.txt`
  await writeFile(join(directorio, nombre), `Para: ${para}\nAsunto: ${asunto}\n\n${cuerpo}\n`, 'utf8')
}
