/** Crea .env (con secretos aleatorios), las bases y el usuario propios, y migra. No imprime claves. */
import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { leerConfig } from '../config'
import { abrirBase } from './conexion'
import { migrar } from './migrar'

const ARCHIVO = '.env'
const clave = () => `H1-${randomBytes(18).toString('base64url')}`

/** Añade al .env solo lo que falte. */
function completarEnv(): void {
  if (!existsSync(ARCHIVO)) writeFileSync(ARCHIVO, '')
  const actual = readFileSync(ARCHIVO, 'utf8')
  const faltan = Object.entries({
    DB_NOMBRE: 'hornada_web', DB_USUARIO: 'hornada', DB_CLAVE: clave(), DB_POOL: '3',
    SECRETO: randomBytes(32).toString('hex'), API_PUERTO: '4320', APP_URL: 'http://localhost:5320',
    ACCESO_RAPIDO: '1', DEMO_CLAVE: clave(),
  }).filter(([n]) => !new RegExp(`^${n}=`, 'm').test(actual))
  if (faltan.length) appendFileSync(ARCHIVO, `${actual && !actual.endsWith('\n') ? '\n' : ''}${faltan.map(([n, v]) => `${n}=${v}`).join('\n')}\n`)
  process.loadEnvFile(ARCHIVO)
}

completarEnv()
const { db } = leerConfig()
if (![db.database, db.user].every((n) => /^[a-z0-9_]+$/i.test(n))) throw new Error('DB_NOMBRE y DB_USUARIO solo admiten letras, números y _')

const admin = await mysql.createConnection({
  host: db.host, port: db.port,
  user: process.env.DB_ADMIN_USUARIO ?? 'root', password: process.env.DB_ADMIN_CLAVE ?? '',
  // Sin TLS, la clave pública de caching_sha2 solo se pide a un MySQL de este mismo equipo.
  allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(db.host),
})
for (const nombre of [db.database, `${db.database}_test`]) {
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${nombre}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`)
}
for (const host of ['localhost', '127.0.0.1']) {
  await admin.query('CREATE USER IF NOT EXISTS ?@? IDENTIFIED BY ?', [db.user, host, db.password])
  await admin.query('ALTER USER ?@? IDENTIFIED BY ?', [db.user, host, db.password])
  for (const nombre of [db.database, `${db.database}_test`]) {
    await admin.query(`GRANT ALL PRIVILEGES ON \`${nombre.replaceAll('_', '\\_')}\`.* TO ?@?`, [db.user, host])
  }
}
await admin.end()

const base = abrirBase(db)
const nuevas = await migrar(base)
await base.cerrar()
console.log(`Bases ${db.database} y ${db.database}_test listas. Migraciones nuevas: ${nuevas.length}.`)
