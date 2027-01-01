/** Gestos sobre el tablero: toque rota, arrastre mueve, abajo rápido deja caer, arriba guarda. */
import { useRef, type PointerEvent } from 'react'
import type { Sesion } from './sesion'

export function useGestos(sesion: Sesion, activo: boolean) {
  const inicio = useRef<{ x: number; y: number; t: number; movido: boolean; paso: number } | null>(null)

  return {
    onPointerDown(e: PointerEvent) {
      if (e.pointerType === 'mouse') return
      const celda = e.currentTarget.clientWidth / 10
      inicio.current = { x: e.clientX, y: e.clientY, t: performance.now(), movido: false, paso: celda }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e: PointerEvent) {
      const g = inicio.current
      if (!g || !activo) return
      const dx = e.clientX - g.x
      if (Math.abs(dx) >= g.paso) {
        sesion.accion(dx > 0 ? 'der' : 'izq')
        g.x += Math.sign(dx) * g.paso
        g.movido = true
      }
    },
    onPointerUp(e: PointerEvent) {
      const g = inicio.current
      inicio.current = null
      if (!g || !activo) return
      const dy = e.clientY - g.y
      const rapido = performance.now() - g.t < 350
      if (dy > g.paso * 2 && rapido) sesion.accion('caida')
      else if (dy < -g.paso * 2) sesion.accion('reserva')
      else if (dy > g.paso) for (let i = 0; i < Math.round(dy / g.paso); i++) sesion.accion('abajo')
      else if (!g.movido && Math.abs(dy) < g.paso / 2) sesion.accion('rotar')
    },
  }
}
