/** Estadísticas acumuladas y logros. */
import type { Almacen } from './almacen'

export interface Estadisticas {
  partidas: number
  lineas: number
  piezas: number
  cuartetos: number
  tiempoMs: number
  mejorCombo: number
  mejorPuntos: number
  mejorSprintMs: number
  duelosGanados: number
  duelosPerdidos: number
  sumaNotas: number
  piezasCalificadas: number
  reservas: number
  mejorZen: number
  /** Estrellas ganadas en la campaña. */
  estrellas: number
}

export const ESTADISTICAS_BASE: Estadisticas = {
  partidas: 0, lineas: 0, piezas: 0, cuartetos: 0, tiempoMs: 0, mejorCombo: 0, mejorPuntos: 0, mejorSprintMs: 0,
  duelosGanados: 0, duelosPerdidos: 0, sumaNotas: 0, piezasCalificadas: 0, reservas: 0, mejorZen: 0, estrellas: 0,
}

export const CATEGORIAS_LOGRO = ['Oficio', 'Velocidad', 'Constancia', 'Campaña'] as const

export interface Logro {
  categoria: (typeof CATEGORIAS_LOGRO)[number]
  id: string
  nombre: string
  detalle: string
  avance: (e: Estadisticas) => [number, number]
}

const hasta = (valor: number, meta: number): [number, number] => [Math.min(valor, meta), meta]

export const LOGROS: Logro[] = [
  { categoria: 'Oficio', id: 'primera', nombre: 'Primera hilada', detalle: 'Completa una línea.', avance: (e) => hasta(e.lineas, 1) },
  { categoria: 'Oficio', id: 'horno', nombre: 'Hornada completa', detalle: 'Completa cuatro líneas de una vez.', avance: (e) => hasta(e.cuartetos, 1) },
  { categoria: 'Velocidad', id: 'racha', nombre: 'Mano caliente', detalle: 'Encadena tres piezas que completan línea.', avance: (e) => hasta(e.mejorCombo, 3) },
  { categoria: 'Oficio', id: 'miles', nombre: 'Muro firme', detalle: 'Suma 5000 puntos en una partida.', avance: (e) => hasta(e.mejorPuntos, 5000) },
  { categoria: 'Constancia', id: 'cien', nombre: 'Cien hiladas', detalle: 'Completa 100 líneas en total.', avance: (e) => hasta(e.lineas, 100) },
  { categoria: 'Constancia', id: 'obrero', nombre: 'Mil ladrillos', detalle: 'Coloca 1000 piezas.', avance: (e) => hasta(e.piezas, 1000) },
  { categoria: 'Velocidad', id: 'sprint', nombre: 'A contrarreloj', detalle: 'Termina un sprint.', avance: (e) => hasta(e.mejorSprintMs ? 1 : 0, 1) },
  { categoria: 'Velocidad', id: 'duelo', nombre: 'Le ganaste al piloto', detalle: 'Gana un duelo.', avance: (e) => hasta(e.duelosGanados, 1) },
  { categoria: 'Oficio', id: 'plano', nombre: 'Ojo de plomada', detalle: 'Nota media de 85 en al menos 100 piezas.', avance: (e) => hasta(e.piezasCalificadas >= 100 && e.sumaNotas / e.piezasCalificadas >= 85 ? 1 : 0, 1) },
  { categoria: 'Constancia', id: 'alacena', nombre: 'Buena alacena', detalle: 'Usa la reserva 20 veces.', avance: (e) => hasta(e.reservas, 20) },
  { categoria: 'Constancia', id: 'calma', nombre: 'Sin apuro', detalle: 'Completa 40 líneas en una partida zen.', avance: (e) => hasta(e.mejorZen, 40) },
  { categoria: 'Campaña', id: 'obra1', nombre: 'Obra en marcha', detalle: 'Gana 6 estrellas en la campaña.', avance: (e) => hasta(e.estrellas, 6) },
  { categoria: 'Campaña', id: 'obra2', nombre: 'Medio barrio', detalle: 'Gana 18 estrellas en la campaña.', avance: (e) => hasta(e.estrellas, 18) },
  { categoria: 'Campaña', id: 'obra3', nombre: 'Cumbrera puesta', detalle: 'Gana 30 estrellas en la campaña.', avance: (e) => hasta(e.estrellas, 30) },
]

export const leerEstadisticas = (a: Almacen): Estadisticas => ({ ...ESTADISTICAS_BASE, ...a.leer('estadisticas', {}) })

export const conseguidos = (e: Estadisticas): string[] =>
  LOGROS.filter((l) => { const [v, m] = l.avance(e); return v >= m }).map((l) => l.id)

/** Aplica un cambio a las estadísticas y devuelve los logros recién obtenidos. */
export function actualizarEstadisticas(a: Almacen, cambio: (e: Estadisticas) => void): Logro[] {
  const e = leerEstadisticas(a)
  const antes = new Set(conseguidos(e))
  cambio(e)
  a.guardar('estadisticas', e)
  return LOGROS.filter((l) => conseguidos(e).includes(l.id) && !antes.has(l.id))
}
