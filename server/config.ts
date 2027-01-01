/** Configuración desde el entorno (.env se carga con --env-file-if-exists). */
export interface Config {
  produccion: boolean
  puerto: number
  appUrl: string
  secreto: string
  accesoRapido: boolean
  claveDemo: string
  dirCorreos: string
  db: { host: string; port: number; user: string; password: string; database: string; pool: number }
}

type Entorno = Partial<Record<string, string>>

export function leerConfig(env: Entorno = process.env): Config {
  const produccion = env.NODE_ENV === 'production'
  const secreto = env.SECRETO ?? ''
  if (secreto.length < 32) throw new Error('Falta SECRETO (32 caracteres o más). Ejecuta: npm run db:crear')
  const pool = Number(env.DB_POOL ?? 3)
  return {
    produccion,
    puerto: Number(env.API_PUERTO ?? 4320),
    appUrl: (env.APP_URL ?? 'http://localhost:5320').replace(/\/$/, ''),
    secreto,
    accesoRapido: !produccion && env.ACCESO_RAPIDO === '1',
    claveDemo: env.DEMO_CLAVE ?? '',
    dirCorreos: env.DIR_CORREOS ?? 'server/correos',
    db: {
      host: env.DB_HOST ?? '127.0.0.1',
      port: Number(env.DB_PUERTO ?? 3306),
      user: env.DB_USUARIO ?? 'hornada',
      password: env.DB_CLAVE ?? '',
      database: env.DB_NOMBRE ?? 'hornada_web',
      pool: Math.min(5, Math.max(1, pool || 3)),
    },
  }
}
