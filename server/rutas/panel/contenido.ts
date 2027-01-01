/** Programar el reto diario y crear logros propios. */
import type { FastifyInstance } from 'fastify'
import { METRICAS } from '../../../src/compartido/panel'
import type { Contexto } from '../../contexto'
import { exigir, texto } from '../../errores'
import { auditar, exigirPermiso, idDe } from '../../panel/acceso'
import { fechaReto } from '../../servicios/reto'

const fechaDe = (v: string): string => {
  exigir(/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v), 400, 'La fecha no es válida.')
  return v
}

export async function rutasContenido(app: FastifyInstance, contexto: Contexto) {
  const { base, ahora } = contexto

  app.get('/api/logros', async () => ({ logros: await base.filas('SELECT id, nombre, detalle, metrica, meta FROM logros WHERE activo = 1 ORDER BY id') }))

  app.put<{ Params: { fecha: string }; Body: { activo?: unknown } }>('/api/panel/retos/:fecha', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'reto.gestionar')
    const fecha = fechaDe(peticion.params.fecha)
    const titulo = texto(peticion.body, 'titulo', 60).trim()
    const nota = texto(peticion.body, 'nota', 200).trim()
    exigir(titulo.length >= 3, 400, 'Escribe un título de al menos 3 letras.')
    const activo = peticion.body?.activo !== false
    const previo = await base.una('SELECT fecha FROM retos WHERE fecha = ?', [fecha])
    exigir(previo || fecha >= fechaReto(ahora()), 400, 'Solo se programan retos de hoy en adelante.')
    await base.ejecutar('INSERT INTO retos (fecha, titulo, nota, activo) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE titulo = ?, nota = ?, activo = ?', [fecha, titulo, nota, activo, titulo, nota, activo])
    await auditar(contexto, autor, previo ? 'editar' : 'crear', 'reto', fecha, `${titulo}${activo ? '' : ' (cerrado)'}`)
    return { ok: true }
  })

  app.delete<{ Params: { fecha: string } }>('/api/panel/retos/:fecha', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'reto.gestionar')
    const fecha = fechaDe(peticion.params.fecha)
    const { affectedRows } = await base.ejecutar('DELETE FROM retos WHERE fecha = ?', [fecha])
    exigir(affectedRows === 1, 404, 'Ese día no tiene reto programado.')
    await auditar(contexto, autor, 'borrar', 'reto', fecha)
    return { ok: true }
  })

  /** Valida un logro; `id` 0 es uno nuevo. */
  async function logro(cuerpo: unknown, id: number) {
    const nombre = texto(cuerpo, 'nombre', 40).trim()
    const detalle = texto(cuerpo, 'detalle', 120).trim()
    const metrica = texto(cuerpo, 'metrica', 30)
    const meta = Number((cuerpo as { meta?: unknown }).meta)
    exigir(nombre.length >= 3 && detalle.length >= 5, 400, 'Completa el nombre y el detalle.')
    exigir(Object.hasOwn(METRICAS, metrica), 400, 'Esa métrica no existe.')
    exigir(Number.isInteger(meta) && meta > 0 && meta <= 10_000_000, 400, 'La meta debe ser un número entero positivo.')
    exigir(!(await base.una('SELECT id FROM logros WHERE nombre = ? AND id <> ?', [nombre, id])), 409, 'Ya hay un logro con ese nombre.')
    const activo = (cuerpo as { activo?: unknown }).activo !== false
    return { nombre, valores: [nombre, detalle, metrica, meta, activo] }
  }

  app.post('/api/panel/logros', async (peticion, respuesta) => {
    const autor = await exigirPermiso(contexto, peticion, 'logros.gestionar')
    const { nombre, valores } = await logro(peticion.body, 0)
    const { insertId } = await base.ejecutar('INSERT INTO logros (nombre, detalle, metrica, meta, activo) VALUES (?, ?, ?, ?, ?)', valores)
    await auditar(contexto, autor, 'crear', 'logros', insertId, nombre)
    return respuesta.code(201).send({ id: insertId })
  })

  app.patch<{ Params: { id: string } }>('/api/panel/logros/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'logros.gestionar')
    const id = idDe(peticion.params.id)
    const { nombre, valores } = await logro(peticion.body, id)
    const { affectedRows } = await base.ejecutar('UPDATE logros SET nombre = ?, detalle = ?, metrica = ?, meta = ?, activo = ? WHERE id = ?', [...valores, id])
    exigir(affectedRows === 1, 404, 'Ese logro no existe.')
    await auditar(contexto, autor, 'editar', 'logros', id, nombre)
    return { ok: true }
  })

  app.delete<{ Params: { id: string } }>('/api/panel/logros/:id', async (peticion) => {
    const autor = await exigirPermiso(contexto, peticion, 'logros.gestionar')
    const id = idDe(peticion.params.id)
    const previo = await base.una<{ nombre: string }>('SELECT nombre FROM logros WHERE id = ?', [id])
    exigir(previo, 404, 'Ese logro no existe.')
    await base.ejecutar('DELETE FROM logros WHERE id = ?', [id])
    await auditar(contexto, autor, 'borrar', 'logros', id, previo.nombre)
    return { ok: true }
  })
}
