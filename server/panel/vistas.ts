/** Los listados del panel y lo que cada uno permite buscar, filtrar y ordenar. */
import { cifrasAuditoria, cifrasClasificaciones, cifrasJugadores, cifrasLogros, cifrasMarcas, cifrasObras, cifrasReto } from './cifras'
import type { Vista } from './listado'

const FECHA = /^\d{4}-\d{2}-\d{2}$/
const desde = (columna: string) => (v: string) => (FECHA.test(v) ? ([`${columna} >= ?`, [v]] as [string, string[]]) : null)
const hasta = (columna: string) => (v: string) => (FECHA.test(v) ? ([`${columna} < ? + INTERVAL 1 DAY`, [v]] as [string, string[]]) : null)
const igual = (columna: string) => (v: string) => [`${columna} = ?`, [v.slice(0, 30)]] as [string, string[]]

const TODAS = { id: 'todas', nombre: 'Todas' }
const CATEGORIAS = [['maraton', 'Maratón'], ['sprint', 'Sprint'], ['ultra', 'Ultra'], ['duelo', 'Duelo'], ['reto', 'Reto']]
  .map(([id, nombre]) => ({ id, nombre, donde: `t.categoria = '${id}'` }))

const ORDEN_MARCA = "CASE WHEN p.categoria = 'sprint' THEN p.tiempo_ms ELSE -CAST(p.puntos AS SIGNED) END, p.id"

export const VISTAS: Record<string, Vista> = {
  jugadores: {
    permiso: 'jugadores.ver',
    sql: `SELECT u.id, u.nombre, u.correo, u.rol, u.es_demo AS demo, u.bloqueado, u.creado_en AS alta,
      (SELECT COUNT(*) FROM puntuaciones p WHERE p.usuario_id = u.id) AS marcas,
      (SELECT COALESCE(MAX(p.puntos), 0) FROM puntuaciones p WHERE p.usuario_id = u.id AND p.oculta = 0) AS mejor
      FROM usuarios u`,
    columnas: [['nombre', 'Nombre'], ['correo', 'Correo'], ['rol', 'Rol'], ['marcas', 'Marcas'], ['mejor', 'Mejor puntaje'], ['bloqueado', 'Suspendido'], ['alta', 'Alta']],
    ordenables: ['nombre', 'correo', 'rol', 'marcas', 'mejor', 'alta'],
    buscar: ['t.nombre', 't.correo'],
    pestanas: [
      { id: 'todas', nombre: 'Todos' },
      { id: 'jugadores', nombre: 'Jugadores', donde: "t.rol = 'jugador'" },
      { id: 'equipo', nombre: 'Equipo', donde: "t.rol <> 'jugador'" },
      { id: 'suspendidos', nombre: 'Suspendidos', donde: 't.bloqueado = 1' },
    ],
    filtros: { rol: igual('t.rol'), desde: desde('t.alta'), hasta: hasta('t.alta'), demo: (v) => (v === '1' || v === '0' ? ['t.demo = ?', [Number(v)]] : null) },
    orden: ['alta', 'desc'],
    cifras: cifrasJugadores,
  },
  marcas: {
    permiso: 'marcas.ver',
    sql: `SELECT p.id, u.nombre AS jugador, p.categoria, p.puntos, p.lineas, p.tiempo_ms AS tiempo, p.nivel, p.ganada,
      p.oculta, p.motivo, p.creado_en AS fecha FROM puntuaciones p JOIN usuarios u ON u.id = p.usuario_id`,
    columnas: [['jugador', 'Jugador'], ['categoria', 'Modo'], ['puntos', 'Puntos'], ['lineas', 'Líneas'], ['tiempo', 'Tiempo (ms)'], ['oculta', 'Anulada'], ['motivo', 'Motivo'], ['fecha', 'Fecha']],
    ordenables: ['jugador', 'categoria', 'puntos', 'lineas', 'tiempo', 'fecha'],
    buscar: ['t.jugador', 't.motivo'],
    pestanas: [TODAS, { id: 'validas', nombre: 'Válidas', donde: 't.oculta = 0' }, { id: 'anuladas', nombre: 'Anuladas', donde: 't.oculta = 1' }],
    filtros: {
      categoria: igual('t.categoria'), desde: desde('t.fecha'), hasta: hasta('t.fecha'),
      minimo: (v) => (/^\d{1,9}$/.test(v) ? ['t.puntos >= ?', [Number(v)]] : null),
    },
    orden: ['fecha', 'desc'],
    cifras: cifrasMarcas,
  },
  clasificaciones: {
    permiso: 'marcas.ver',
    sql: `WITH m AS (
        SELECT p.*, ROW_NUMBER() OVER (PARTITION BY p.usuario_id, p.categoria, p.reto_fecha ORDER BY ${ORDEN_MARCA}) AS n
        FROM puntuaciones p JOIN usuarios u ON u.id = p.usuario_id
        WHERE p.oculta = 0 AND u.bloqueado = 0 AND (p.categoria NOT IN ('sprint', 'duelo') OR p.ganada = 1))
      SELECT p.id, ROW_NUMBER() OVER (PARTITION BY p.categoria, p.reto_fecha ORDER BY ${ORDEN_MARCA}) AS puesto, u.nombre AS jugador,
        p.categoria, DATE_FORMAT(p.reto_fecha, '%Y-%m-%d') AS reto, p.puntos, p.lineas, p.tiempo_ms AS tiempo, p.creado_en AS fecha
      FROM m AS p JOIN usuarios u ON u.id = p.usuario_id WHERE p.n = 1`,
    columnas: [['puesto', 'Puesto'], ['jugador', 'Jugador'], ['categoria', 'Modo'], ['reto', 'Reto'], ['puntos', 'Puntos'], ['lineas', 'Líneas'], ['tiempo', 'Tiempo (ms)']],
    ordenables: ['puesto', 'jugador', 'puntos', 'lineas', 'tiempo', 'fecha'],
    buscar: ['t.jugador'],
    pestanas: CATEGORIAS,
    filtros: { fecha: (v) => (FECHA.test(v) ? ['t.reto = ?', [v]] : null) },
    orden: ['puesto', 'asc'],
    cifras: cifrasClasificaciones,
  },
  reto: {
    permiso: 'reto.ver',
    sql: `SELECT d.fecha AS id, DATE_FORMAT(d.fecha, '%Y-%m-%d') AS fecha, COALESCE(r.titulo, 'Reto del día') AS titulo,
        COALESCE(r.nota, '') AS nota, COALESCE(r.activo, 1) AS activo, r.fecha IS NOT NULL AS programado,
        (SELECT COUNT(*) FROM boletos b WHERE b.reto_fecha = d.fecha AND b.iniciado_en IS NOT NULL) AS intentos,
        (SELECT COUNT(DISTINCT usuario_id) FROM puntuaciones p WHERE p.reto_fecha = d.fecha AND p.oculta = 0) AS jugadores,
        (SELECT COALESCE(MAX(puntos), 0) FROM puntuaciones p WHERE p.reto_fecha = d.fecha AND p.oculta = 0) AS mejor
      FROM (SELECT fecha FROM retos UNION SELECT reto_fecha FROM puntuaciones WHERE reto_fecha IS NOT NULL
            UNION SELECT reto_fecha FROM boletos WHERE reto_fecha IS NOT NULL) d LEFT JOIN retos r ON r.fecha = d.fecha`,
    columnas: [['fecha', 'Fecha'], ['titulo', 'Título'], ['intentos', 'Intentos'], ['jugadores', 'Jugadores'], ['mejor', 'Mejor puntaje'], ['activo', 'Abierto']],
    ordenables: ['fecha', 'titulo', 'intentos', 'jugadores', 'mejor'],
    buscar: ['t.titulo', 't.fecha'],
    pestanas: [TODAS, { id: 'programados', nombre: 'Programados', donde: 't.programado = 1' }, { id: 'cerrados', nombre: 'Cerrados', donde: 't.activo = 0' }],
    filtros: { desde: desde('t.fecha'), hasta: hasta('t.fecha') },
    orden: ['fecha', 'desc'],
    cifras: cifrasReto,
  },
  logros: {
    permiso: 'logros.ver',
    sql: `SELECT l.id, l.nombre, l.detalle, l.metrica, l.meta, l.activo,
        (SELECT COUNT(*) FROM progresos p WHERE CAST(JSON_UNQUOTE(JSON_EXTRACT(p.datos, CONCAT('$.estadisticas.', l.metrica))) AS UNSIGNED) >= l.meta) AS conseguido
      FROM logros l`,
    columnas: [['nombre', 'Nombre'], ['detalle', 'Detalle'], ['metrica', 'Métrica'], ['meta', 'Meta'], ['conseguido', 'Lo consiguieron'], ['activo', 'Publicado']],
    ordenables: ['nombre', 'metrica', 'meta', 'conseguido'],
    buscar: ['t.nombre', 't.detalle'],
    pestanas: [{ id: 'todas', nombre: 'Todos' }, { id: 'publicados', nombre: 'Publicados', donde: 't.activo = 1' }, { id: 'ocultos', nombre: 'Ocultos', donde: 't.activo = 0' }],
    filtros: { metrica: igual('t.metrica') },
    orden: ['nombre', 'asc'],
    cifras: cifrasLogros,
  },
  obras: {
    permiso: 'obras.ver',
    sql: 'SELECT id, nombre, tipo, valor, segundos, gravedad, escombro, activo FROM obras',
    columnas: [['nombre', 'Nombre'], ['tipo', 'Meta'], ['valor', 'Cantidad'], ['segundos', 'Segundos'], ['gravedad', 'Velocidad'], ['escombro', 'Escombro'], ['activo', 'Publicado']],
    ordenables: ['nombre', 'tipo', 'valor', 'segundos', 'gravedad'],
    buscar: ['t.nombre'],
    pestanas: [{ id: 'todas', nombre: 'Todos' }, { id: 'publicados', nombre: 'Publicados', donde: 't.activo = 1' }, { id: 'ocultos', nombre: 'Ocultos', donde: 't.activo = 0' }],
    filtros: { tipo: igual('t.tipo') },
    orden: ['nombre', 'asc'],
    cifras: cifrasObras,
  },
  auditoria: {
    permiso: 'auditoria.ver',
    sql: 'SELECT id, creado_en AS fecha, usuario_nombre AS autor, accion, entidad, referencia, detalle FROM auditoria',
    columnas: [['fecha', 'Fecha'], ['autor', 'Autor'], ['accion', 'Acción'], ['entidad', 'Módulo'], ['referencia', 'Referencia'], ['detalle', 'Detalle']],
    ordenables: ['fecha', 'autor', 'accion', 'entidad'],
    buscar: ['t.autor', 't.detalle', 't.referencia'],
    pestanas: [
      TODAS,
      ...[['crear', 'Altas'], ['editar', 'Cambios'], ['anular', 'Anulaciones'], ['borrar', 'Borrados']].map(([id, nombre]) => ({ id, nombre, donde: `t.accion = '${id}'` })),
    ],
    filtros: { entidad: igual('t.entidad'), desde: desde('t.fecha'), hasta: hasta('t.fecha') },
    orden: ['fecha', 'desc'],
    cifras: cifrasAuditoria,
  },
}
