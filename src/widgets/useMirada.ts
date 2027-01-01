/** Mueve las pupilas de Tito hacia el cursor (solo con ratón y sin movimiento reducido). */
import { useEffect, type RefObject } from 'react'

export function useMirada(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const mirar = (e: PointerEvent) => {
      const caja = ref.current?.getBoundingClientRect()
      if (!caja) return
      const dx = e.clientX - caja.x - caja.width / 2
      const dy = e.clientY - caja.y - caja.height / 2
      const d = Math.hypot(dx, dy) || 1
      ref.current?.style.setProperty('--mira-x', `${(dx / d) * 2.6}px`)
      ref.current?.style.setProperty('--mira-y', `${(dy / d) * 2.6}px`)
    }
    window.addEventListener('pointermove', mirar, { passive: true })
    return () => window.removeEventListener('pointermove', mirar)
  }, [ref])
}
