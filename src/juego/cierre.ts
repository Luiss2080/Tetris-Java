/** Al terminar una partida: récords, estadísticas, logros y repetición. */
import { grabar } from '../motor/repeticion'
import type { Almacen } from '../persistencia/almacen'
import { actualizarEstadisticas, type Logro } from '../persistencia/progreso'
import { anotarRecord } from '../persistencia/records'
import type { Sesion } from './sesion'

export interface Resumen {
  ganada: boolean
  puesto: number | null
  logros: Logro[]
}

export function cerrarSesion(sesion: Sesion, almacen: Almacen, fecha = new Date().toISOString()): Resumen {
  const { partida, modo } = sesion
  const ganada = partida.fin?.ganada ?? false
  if (sesion.reproductor) return { ganada, puesto: null, logros: [] }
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
  almacen.guardar('repeticion', grabar(partida))
  return { ganada, puesto, logros }
}
