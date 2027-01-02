/** Niveles especiales de la campaña: lista pública y gestión desde el panel. */
import type { FastifyInstance } from 'fastify'
import type { Contexto } from '../../contexto'
import { exigir, texto } from '../../errores'
import { auditar, exigirPermiso, idDe } from '../../panel/acceso'

const TIPOS = ['lineas', 'puntos', 'cuartetos']

export async function rutasObras(app: FastifyInstance, contexto: Contexto) {
  const { base } = contexto

  app.get('/api/obras', async () => ({
    obras: await base.filas('SELECT id, nombre, tipo, valor, segundos, gravedad, escombro FROM obras WHERE activo = 1 ORDER BY id LIMIT 50'),
  }))

  /** Valida un nivel; `id` 0 es uno nuevo. */
  async function obra(cuerpo: unknown, id: number) {
    const campos = (cuerpo ?? {}) as Record<string, unknown>
    const entero = (clave: string, nombre: string, min: number, max: number): number => {
      const n = Number(campos[clave])
      exigir(Number.isInteger(n) && n >= min && n <= max, 400, `${nombre} debe estar entre ${min} y ${max}.`)
      return n
    }
    const nombre = texto(cuerpo, 'nombre', 40).trim()
    const tipo = texto(cuerpo, 'tipo', 10)
    exigir(nombre.length >= 3, 400, 'Escribe un nombre de al menos 3 letras.')
    exigir(TIPOS.includes(tipo), 400, 'Ese tipo de meta no existe.')
    const valores = [
      nombre, tipo, entero('valor', 'La meta', 1, 100_000), entero('segundos', 'El tiempo', 30, 900),
      entero('gravedad', 'La velocidad', 1, 15), entero('escombro', 'El escombro', 0, 12), campos.activo !== false,
    ]
    exigir(!(await base.una('SELECT id FROM obras WHERE nombre = ? AND id <> ?', [nombre, id])), 409, 'Ya hay un nivel con ese nombre.')
    return { nombre, valores }
  }

  app.post('/api/panel/obras', async (peticion, respuesta) => {
    const autor = await exigirPermiso(contexto, peticion, 'obras.gestionar')
    const { nombre, valores } = await obra(peticion.body, 0)
    const { insertId } = await base.ejecutar('INSERT INTO obras (nombre, tipo, valor, segundos, gravedad, escombro, activo) VALUES (?, ?, ?, ?, ?, ?, ?)', valores)
    await auditar(contexto, autor, 'crear', 'obras', insertId, nombre)
    return respuesta.code(201).send({ id: insertId })
  })

  app.patch<{ Params: { id: string } }>('/api/panel/obras/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'obras.gestionar')
    const id = idDe(peticion.params.id)
    const { nombre, valores } = await obra(peticion.body, id)
    const { affectedRows } = await base.ejecutar('UPDATE obras SET nombre = ?, tipo = ?, valor = ?, segundos = ?, gravedad = ?, escombro = ?, activo = ? WHERE id = ?', [...valores, id])
    exigir(affectedRows === 1, 404, 'Ese nivel no existe.')
    await auditar(contexto, autor, 'editar', 'obras', id, nombre)
    return { ok: true }
  })

  app.delete<{ Params: { id: string } }>('/api/panel/obras/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'obras.gestionar')
    const id = idDe(peticion.params.id)
    const previo = await base.una<{ nombre: string }>('SELECT nombre FROM obras WHERE id = ?', [id])
    exigir(previo, 404, 'Ese nivel no existe.')
    await base.ejecutar('DELETE FROM obras WHERE id = ?', [id])
    await auditar(contexto, autor, 'borrar', 'obras', id, previo.nombre)
    return { ok: true }
  })
}
