/** Cifras de cada módulo: cada una sale de su propio cálculo. */
import type { Lista } from '../../src/compartido/panel'
import type { Base } from '../db/conexion'

const numero = (n: number) => Math.round(n).toLocaleString('es-BO')

/** Cada entrada: título, nota y consulta que devuelve una sola columna `v`. */
type Definicion = [string, string, string, ('%' | '')?]

const calcular = (lista: Definicion[]) => async (base: Base): Promise<Lista['cifras']> => {
  const cifras: Lista['cifras'] = []
  for (const [nombre, nota, sql, sufijo = ''] of lista) {
    const v = Number((await base.una<{ v: number | string | null }>(sql))?.v ?? 0)
    cifras.push({ nombre, nota, valor: `${numero(v)}${sufijo}` })
  }
  return cifras
}

export const cifrasJugadores = calcular([
  ['Jugaron esta semana', 'Con al menos una marca en 7 días', 'SELECT COUNT(DISTINCT usuario_id) AS v FROM puntuaciones WHERE creado_en >= NOW() - INTERVAL 7 DAY'],
  ['Sin estrenarse', 'Cuentas sin ninguna marca', 'SELECT COUNT(*) AS v FROM usuarios u WHERE NOT EXISTS (SELECT 1 FROM puntuaciones p WHERE p.usuario_id = u.id)'],
  ['Marcas por jugador', 'Promedio entre quienes juegan', 'SELECT COUNT(*) / NULLIF(COUNT(DISTINCT usuario_id), 0) AS v FROM puntuaciones'],
  ['Equipo de gestión', 'Moderación y administración', "SELECT COUNT(*) AS v FROM usuarios WHERE rol <> 'jugador'"],
])

export const cifrasMarcas = calcular([
  ['Puntaje récord', 'Entre las marcas válidas', 'SELECT MAX(puntos) AS v FROM puntuaciones WHERE oculta = 0'],
  ['Líneas levantadas', 'Suma de las marcas válidas', 'SELECT SUM(lineas) AS v FROM puntuaciones WHERE oculta = 0'],
  ['Minutos de juego', 'Tiempo comprobado por el servidor', 'SELECT SUM(tiempo_ms) / 60000 AS v FROM puntuaciones'],
  ['Anuladas', 'Porcentaje sobre el total', 'SELECT 100 * SUM(oculta) / NULLIF(COUNT(*), 0) AS v FROM puntuaciones', '%'],
])

export const cifrasClasificaciones = calcular([
  ['Tablas con marcas', 'Modos y días de reto', "SELECT COUNT(DISTINCT categoria, COALESCE(reto_fecha, '2000-01-01')) AS v FROM puntuaciones WHERE oculta = 0"],
  ['Jugadores clasificados', 'Con al menos una marca válida', 'SELECT COUNT(DISTINCT usuario_id) AS v FROM puntuaciones WHERE oculta = 0'],
  ['Victorias en duelo', 'Contra el piloto', "SELECT COUNT(*) AS v FROM puntuaciones WHERE categoria = 'duelo' AND ganada = 1 AND oculta = 0"],
  ['Nivel más alto', 'Alcanzado en una marca válida', 'SELECT MAX(nivel) AS v FROM puntuaciones WHERE oculta = 0'],
])

export const cifrasReto = calcular([
  ['Intentos de hoy', 'Partidas del reto empezadas', 'SELECT COUNT(*) AS v FROM boletos WHERE iniciado_en IS NOT NULL AND reto_fecha = DATE(UTC_TIMESTAMP() - INTERVAL 4 HOUR)'],
  ['Mejor de hoy', 'Puntos en el reto del día', 'SELECT MAX(puntos) AS v FROM puntuaciones WHERE oculta = 0 AND reto_fecha = DATE(UTC_TIMESTAMP() - INTERVAL 4 HOUR)'],
  ['Programados', 'Días por venir con título', 'SELECT COUNT(*) AS v FROM retos WHERE fecha > DATE(UTC_TIMESTAMP() - INTERVAL 4 HOUR)'],
  ['Días jugados', 'Retos con alguna marca', 'SELECT COUNT(DISTINCT reto_fecha) AS v FROM puntuaciones WHERE reto_fecha IS NOT NULL'],
])

export const cifrasLogros = calcular([
  ['Logros propios', 'Creados desde el panel', 'SELECT COUNT(*) AS v FROM logros'],
  ['Publicados', 'Visibles para jugar', 'SELECT COUNT(*) AS v FROM logros WHERE activo = 1'],
  ['Con progreso', 'Cuentas que sincronizan', 'SELECT COUNT(*) AS v FROM progresos'],
  ['Métricas usadas', 'Tipos de meta distintos', 'SELECT COUNT(DISTINCT metrica) AS v FROM logros'],
])

export const cifrasObras = calcular([
  ['Niveles propios', 'Creados desde el panel', 'SELECT COUNT(*) AS v FROM obras'],
  ['Publicados', 'Visibles en la campaña', 'SELECT COUNT(*) AS v FROM obras WHERE activo = 1'],
  ['Con escombro', 'Empiezan con filas puestas', 'SELECT COUNT(*) AS v FROM obras WHERE escombro > 0'],
  ['Minutos de meta', 'Suma del tiempo de todos', 'SELECT SUM(segundos) / 60 AS v FROM obras'],
])

export const cifrasAuditoria = calcular([
  ['Hoy', 'Acciones en 24 horas', 'SELECT COUNT(*) AS v FROM auditoria WHERE creado_en >= UTC_TIMESTAMP() - INTERVAL 1 DAY'],
  ['Autores', 'Personas con acciones', 'SELECT COUNT(DISTINCT usuario_nombre) AS v FROM auditoria'],
  ['Borrados', 'Registros eliminados', "SELECT COUNT(*) AS v FROM auditoria WHERE accion = 'borrar'"],
  ['Anulaciones', 'Marcas retiradas', "SELECT COUNT(*) AS v FROM auditoria WHERE accion = 'anular'"],
])
