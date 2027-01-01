/** Arranque de la API (solo en este equipo; en producción va detrás de un proxy). */
import { crearApp } from './app'
import { leerConfig } from './config'
import { abrirBase } from './db/conexion'
import { migrar } from './db/migrar'

const config = leerConfig()
const base = abrirBase(config.db)
await migrar(base)
const app = await crearApp({ config, base, registro: config.produccion })

for (const senal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(senal, () => void app.close().then(() => base.cerrar()).then(() => process.exit(0)))
}

await app.listen({ port: config.puerto, host: '127.0.0.1' })
console.log(`API de Hornada en http://127.0.0.1:${config.puerto}`)
