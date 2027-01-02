/** Reloj de la pantalla de juego: avanza a paso fijo y reparte sonidos y efectos. */
import { useEffect, useRef, useState } from 'react'
import { sonar, type Efecto } from '../audio/sonidos'
import { COLORES } from '../dibujo/colores'
import type { Efectos } from '../dibujo/particulas'
import { PASO_MS } from '../motor/partida'
import type { Ajustes } from '../persistencia/ajustes'
import type { Aviso, Sesion } from './sesion'

const NOMBRES = ['', 'Una hilada', 'Dos hiladas', 'Tres hiladas', '¡Hornada completa!']

interface Opciones {
  sesion: Sesion
  ajustes: Ajustes
  corriendo: boolean
  velocidad: number
  efectos: { yo: Efectos; rival: Efectos }
  repetir: (ms: number) => void
  alTerminar: () => void
}

function repartir({ quien, evento }: Aviso, o: Opciones): void {
  const volumen = o.ajustes.silencio ? 0 : o.ajustes.efectos
  const lienzo = o.efectos[quien]
  if (evento.tipo === 'fijada') {
    const { filas, puntos } = evento.fijacion
    if (filas.length) {
      lienzo.linea(filas, COLORES[o.ajustes.tema])
      lienzo.rotulo(`${NOMBRES[Math.min(filas.length, 4)]} +${puntos}`)
      if (evento.combo > 1) lienzo.rotulo(`Racha x${evento.combo}`)
    }
    if (quien === 'yo') sonar(filas.length >= 4 ? 'cuarteto' : filas.length ? 'linea' : 'fijar', volumen)
    if (quien === 'yo' && filas.length && o.ajustes.vibracion) navigator.vibrate?.(filas.length * 30)
    return
  }
  if (evento.tipo === 'nivel') lienzo.rotulo(`Nivel ${evento.nivel}`)
  if (quien === 'rival') return
  const efecto: Partial<Record<typeof evento.tipo, Efecto>> = { mover: 'mover', rotar: 'rotar', reserva: 'reserva', nivel: 'nivel', escombro: 'escombro' }
  if (evento.tipo === 'fin') sonar(evento.ganada ? 'victoria' : 'fin', volumen)
  else if (efecto[evento.tipo]) sonar(efecto[evento.tipo]!, volumen)
}

/** Devuelve un contador que cambia cuando hay que refrescar los marcadores. */
export function useBucle(opciones: Opciones): number {
  const [cambios, setCambios] = useState(0)
  // El reloj no debe reiniciarse en cada repintado, o se perdería tiempo de juego.
  const ultimas = useRef(opciones)
  useEffect(() => {
    ultimas.current = opciones
  })
  const { sesion, corriendo, velocidad } = opciones

  useEffect(() => {
    if (!corriendo) return
    let cuadro = 0
    let antes = performance.now()
    let acumulado = 0
    let n = 0
    const ciclo = (ahora: number) => {
      acumulado += Math.min(200, ahora - antes) * velocidad
      antes = ahora
      while (acumulado >= PASO_MS && !sesion.terminada) {
        acumulado -= PASO_MS
        ultimas.current.repetir(PASO_MS)
        sesion.paso()
      }
      const avisos = sesion.recoger()
      avisos.forEach((a) => repartir(a, ultimas.current))
      if (avisos.length || ++n % 6 === 0) setCambios((c) => c + 1)
      if (sesion.terminada) ultimas.current.alTerminar()
      else cuadro = requestAnimationFrame(ciclo)
    }
    cuadro = requestAnimationFrame(ciclo)
    return () => cancelAnimationFrame(cuadro)
  }, [sesion, corriendo, velocidad])

  return cambios
}
