/** Datos de los gráficos del panel: actividad por día y reparto por modo. */
import type { Graficos } from '../../src/compartido/panel'
import type { Base } from '../db/conexion'

export const DIAS = 14

export async function graficos(base: Base): Promise<Graficos> {
  const porDia = await base.filas<{ fecha: string; partidas: number; lineas: number }>(
    `SELECT DATE_FORMAT(creado_en, '%Y-%m-%d') AS fecha, COUNT(*) AS partidas, COALESCE(SUM(lineas), 0) AS lineas
     FROM puntuaciones WHERE oculta = 0 AND creado_en >= CURDATE() - INTERVAL ${DIAS - 1} DAY GROUP BY 1`,
  )
  const hoy = (await base.una<{ hoy: string }>("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoy"))!.hoy
  const dias = Array.from({ length: DIAS }, (_, i) => {
    const fecha = new Date(Date.parse(`${hoy}T00:00:00Z`) - (DIAS - 1 - i) * 86_400_000).toISOString().slice(0, 10)
    const d = porDia.find((x) => x.fecha === fecha)
    return { fecha, partidas: Number(d?.partidas ?? 0), lineas: Number(d?.lineas ?? 0) }
  })
  const modos = await base.filas<{ categoria: string; partidas: number; mejor: number }>(
    'SELECT categoria, COUNT(*) AS partidas, MAX(puntos) AS mejor FROM puntuaciones WHERE oculta = 0 GROUP BY categoria ORDER BY partidas DESC',
  )
  return { dias, modos: modos.map((m) => ({ categoria: m.categoria, partidas: Number(m.partidas), mejor: Number(m.mejor) })) }
}
