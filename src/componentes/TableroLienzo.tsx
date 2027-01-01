/** Lienzo de 10x20 que se redibuja solo y se adapta a su contenedor. */
import { useEffect, useRef, type PointerEvent } from 'react'
import { Efectos } from '../dibujo/particulas'
import { pintarTablero, type Vista } from '../dibujo/tablero'
import type { Juego } from '../motor/juego'

interface Props {
  juego: Juego
  vista: () => Vista
  efectos: Efectos
  etiqueta: string
  className?: string
  onPointerDown?: (e: PointerEvent) => void
  onPointerMove?: (e: PointerEvent) => void
  onPointerUp?: (e: PointerEvent) => void
}

export function TableroLienzo({ juego, vista, efectos, etiqueta, className = '', ...gestos }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const ver = useRef(vista)
  useEffect(() => {
    ver.current = vista
  })

  useEffect(() => {
    const canvas = lienzo.current!
    const ctx = canvas.getContext('2d')!
    let cuadro = 0
    let antes = performance.now()
    const dibujar = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000)
      antes = ahora
      const dpr = window.devicePixelRatio || 1
      const ancho = Math.round(canvas.clientWidth * dpr)
      if (canvas.width !== ancho) {
        canvas.width = ancho
        canvas.height = ancho * 2
      }
      const t = canvas.width / 10
      pintarTablero(ctx, juego, t, ver.current())
      efectos.dibujar(ctx, t, dt)
      cuadro = requestAnimationFrame(dibujar)
    }
    cuadro = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(cuadro)
  }, [juego, efectos])

  return <canvas ref={lienzo} role="img" aria-label={etiqueta} className={`aspect-[1/2] touch-none rounded-xl border-4 border-borde bg-black/25 ${className}`} {...gestos} />
}
