/** Al terminar una partida: récords, estadísticas, logros y repetición. */
import { grabar } from '../motor/repeticion'
import type { Almacen } from '../persistencia/almacen'
import { actualizarEstadisticas, type Logro } from '../persistencia/progreso'
import { anotarRecord } from '../persistencia/records'
import { anotarEncargos, type Encargo } from '../taller/encargos'
import { sumarXp, xpDePartida } from '../taller/temporada'
import type { Sesion } from './sesion'

export interface Resumen {
  ganada: boolean
  puesto: number | null
  logros: Logro[]
  /** Experiencia del pase ganada en la partida, encargos pagados y nivel alcanzado. */
  xp: number
  encargos: Encargo[]
  nivelNuevo: number | null
}

export function cerrarSesion(sesion: Sesion, almacen: Almacen, fecha = new Date().toISOString()): Resumen {
  const { partida, modo } = sesion
  const ganada = partida.fin?.ganada ?? false
  if (sesion.reproductor) return { ganada, puesto: null, logros: [], xp: 0, encargos: [], nivelNuevo: null }
  const limpia = !sesion.usoPiloto
  const { juego } = partida
  const puesto = limpia
    ? anotarRecord(almacen, modo, { puntos: juego.puntuacion, lineas: juego.lineas, tiempoMs: partida.tiempoMs, nivel: partida.nivel, fecha }, ganada)
    : null
  const logros = limpia
    ? actualizarEstadisticas(almacen, (e) => {
        e.partidas++
        e.lineas += juego.lineas
        e.piezas += partida.piezas
        e.cuartetos += partida.cuartetos
        e.tiempoMs += partida.tiempoMs
        e.reservas += sesion.reservas
        e.sumaNotas += sesion.sumaNotas
        e.piezasCalificadas += sesion.calificadas
        e.mejorCombo = Math.max(e.mejorCombo, partida.mejorCombo)
        e.mejorPuntos = Math.max(e.mejorPuntos, juego.puntuacion)
        if (modo === 'zen') e.mejorZen = Math.max(e.mejorZen, juego.lineas)
        if (modo === 'sprint' && ganada) e.mejorSprintMs = Math.min(e.mejorSprintMs || Infinity, partida.tiempoMs)
        if (modo === 'duelo') {
          if (ganada) e.duelosGanados++
          else e.duelosPerdidos++
        }
      })
    : []
  let xp = 0
  let encargos: Encargo[] = []
  let nivelNuevo: number | null = null
  if (limpia) {
    const obra = { lineas: juego.lineas, puntos: juego.puntuacion, cuartetos: partida.cuartetos }
    const dia = new Date(fecha)
    xp = xpDePartida(obra)
    const { antes } = sumarXp(almacen, xp, dia)
    encargos = anotarEncargos(almacen, obra, dia)
    const { ahora } = sumarXp(almacen, 0, dia)
    if (ahora > antes) nivelNuevo = ahora
  }
  almacen.guardar('repeticion', grabar(partida))
  return { ganada, puesto, logros, xp, encargos, nivelNuevo }
}
