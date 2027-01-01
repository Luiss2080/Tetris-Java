/** Banco de pruebas: API real sobre la base _test, con reloj y correo controlados. */
import { existsSync } from 'node:fs'
import { crearApp } from '../app'
import { leerConfig } from '../config'
import type { Mensaje } from '../correo'
import { abrirBase } from '../db/conexion'
import { migrar } from '../db/migrar'

if (existsSync('.env')) process.loadEnvFile('.env')

/** Sin base configurada (por ejemplo en CI) las pruebas de API se omiten. */
export const HAY_BASE = Boolean(process.env.DB_CLAVE && process.env.SECRETO)

export async function montarBanco() {
  const config = leerConfig()
  config.db = { ...config.db, database: `${config.db.database}_test`, pool: 2 }
  const base = abrirBase(config.db)
  await migrar(base)
  await base.ejecutar('DELETE FROM usuarios')
  const correos: Mensaje[] = []
  const reloj = { t: Date.now() }
  const app = await crearApp({ config, base, correo: async (m) => void correos.push(m), ahora: () => reloj.t })
  await app.ready()

  /** Un navegador: guarda su cookie entre peticiones. */
  function cliente() {
    let cookie = ''
    return async <T = Record<string, unknown>>(metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, cuerpo?: object, cabeceras: Record<string, string> = {}) => {
      const r = await app.inject({ method: metodo, url, payload: cuerpo, headers: { ...(cookie && { cookie }), ...cabeceras } })
      const nueva = r.cookies.find((c) => c.name === 'hornada_sesion')
      if (nueva) cookie = nueva.value ? `${nueva.name}=${nueva.value}` : ''
      return { estado: r.statusCode, datos: r.json() as T }
    }
  }

  async function registrado(nombre: string) {
    const pedir = cliente()
    const r = await pedir<{ usuario: { id: number } }>('POST', '/api/cuenta/registro', { nombre, correo: `${nombre}@prueba.test`, clave: 'ladrillo123' })
    if (r.estado !== 201) throw new Error(`No se pudo registrar ${nombre}: ${r.estado}`)
    return { pedir, id: r.datos.usuario.id, correo: `${nombre}@prueba.test` }
  }

  return {
    app, base, correos, reloj, cliente, registrado,
    async cerrar() {
      await app.close()
      await base.cerrar()
    },
  }
}

export type Banco = Awaited<ReturnType<typeof montarBanco>>
