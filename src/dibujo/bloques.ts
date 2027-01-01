/** Dibuja un bloque en los distintos estilos. */
import type { Estilo } from '../persistencia/ajustes'

export function bloque(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, color: string, estilo: Estilo): void {
  const m = Math.max(1, t * 0.05)
  const l = t - m * 2
  ctx.save()
  ctx.translate(x + m, y + m)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.beginPath()
  ctx.roundRect(0, 0, l, l, estilo === 'esmalte' ? t * 0.3 : t * 0.12)
  if (estilo === 'plano-linea') {
    ctx.lineWidth = Math.max(1.5, t * 0.1)
    ctx.globalAlpha *= 0.25
    ctx.fill()
    ctx.globalAlpha /= 0.25
    ctx.stroke()
  } else ctx.fill()
  if (estilo === 'ladrillo') {
    ctx.fillStyle = 'rgba(255,255,255,.28)'
    ctx.fillRect(l * 0.1, l * 0.08, l * 0.8, l * 0.12)
    ctx.fillStyle = 'rgba(0,0,0,.22)'
    ctx.fillRect(l * 0.08, l * 0.47, l * 0.84, l * 0.07)
    ctx.fillRect(l * 0.46, l * 0.54, l * 0.07, l * 0.38)
    ctx.fillRect(l * 0.28, l * 0.2, l * 0.07, l * 0.27)
  } else if (estilo === 'esmalte') {
    const brillo = ctx.createRadialGradient(l * 0.3, l * 0.25, 0, l * 0.5, l * 0.5, l * 0.8)
    brillo.addColorStop(0, 'rgba(255,255,255,.6)')
    brillo.addColorStop(0.4, 'rgba(255,255,255,.08)')
    brillo.addColorStop(1, 'rgba(0,0,0,.28)')
    ctx.fillStyle = brillo
    ctx.fill()
  }
  ctx.restore()
}
