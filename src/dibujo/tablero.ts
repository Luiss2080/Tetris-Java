/** Pinta un tablero: rejilla, bloques, fantasma, pista y pieza actual. */
import type { Movimiento } from '../ia/buscar'
import type { Juego } from '../motor/juego'
import { apoyar, ALTO, ANCHO } from '../motor/tablero'
import { celdas, TIPOS, type Pieza } from '../motor/piezas'
import type { Estilo, Tema } from '../persistencia/ajustes'
import { bloque } from './bloques'
import { COLORES } from './colores'

export interface Vista {
  tema: Tema
  estilo: Estilo
  fantasma: boolean
  pista?: Movimiento | null
  /** Esmalte de la alacena; sin él se usan los del tema. */
  colores?: string[]
}

function contorno(ctx: CanvasRenderingContext2D, p: Pieza, t: number, color: string, guiones: number[]): void {
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = Math.max(1.5, t * 0.08)
  ctx.setLineDash(guiones)
  for (const [f, c] of celdas(p)) {
    ctx.globalAlpha = 0.16
    ctx.fillRect(c * t + 2, f * t + 2, t - 4, t - 4)
    ctx.globalAlpha = 0.9
    ctx.strokeRect(c * t + 2, f * t + 2, t - 4, t - 4)
  }
  ctx.restore()
}

export function pintarTablero(ctx: CanvasRenderingContext2D, juego: Juego, t: number, vista: Vista): void {
  const colores = vista.colores ?? COLORES[vista.tema]
  ctx.clearRect(0, 0, ANCHO * t, ALTO * t)
  ctx.fillStyle = vista.tema === 'cal' ? 'rgba(90,60,30,.16)' : 'rgba(255,255,255,.07)'
  for (let y = 1; y < ALTO; y++) {
    for (let x = 1; x < ANCHO; x++) ctx.fillRect(x * t - 1, y * t - 1, 2, 2)
  }
  juego.rejilla.forEach((fila, y) =>
    fila.forEach((v, x) => {
      if (v) bloque(ctx, x * t, y * t, t, colores[v - 1], vista.estilo)
    }),
  )
  if (juego.terminado) return
  const { actual } = juego
  const color = colores[TIPOS.indexOf(actual.tipo)]
  if (vista.fantasma) contorno(ctx, juego.fantasma(), t, color, [])
  if (vista.pista && vista.pista.tipo === actual.tipo) {
    const destino = apoyar(juego.rejilla, { tipo: actual.tipo, x: vista.pista.x, y: 0, rot: vista.pista.rot })
    contorno(ctx, destino, t, vista.tema === 'cal' ? '#3a2410' : '#fff3c4', [t * 0.2, t * 0.14])
  }
  for (const [f, c] of celdas(actual)) if (f >= 0) bloque(ctx, c * t, f * t, t, color, vista.estilo)
}
