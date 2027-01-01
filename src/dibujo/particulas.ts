/** Chispas y rótulos flotantes (coordenadas en celdas, independientes del tamaño). */
interface Chispa {
  x: number; y: number; vx: number; vy: number; vida: number; color: string
}
interface Rotulo {
  texto: string; y: number; vida: number
}

export class Efectos {
  private chispas: Chispa[] = []
  private rotulos: Rotulo[] = []
  private destellos: { fila: number; vida: number }[] = []
  readonly reducido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  linea(filas: number[], colores: string[]): void {
    for (const fila of filas) {
      this.destellos.push({ fila, vida: 1 })
      if (this.reducido) continue
      for (let i = 0; i < 24; i++) {
        this.chispas.push({
          x: Math.random() * 10, y: fila + 0.5, vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 8,
          vida: 1, color: colores[Math.floor(Math.random() * 7)],
        })
      }
    }
  }

  rotulo(texto: string): void {
    this.rotulos.push({ texto, y: 9, vida: 1.4 })
  }

  dibujar(ctx: CanvasRenderingContext2D, t: number, dt: number): void {
    ctx.save()
    this.destellos = this.destellos.filter((d) => (d.vida -= dt * 2.6) > 0)
    for (const d of this.destellos) {
      ctx.fillStyle = `rgba(255,236,190,${d.vida * 0.85})`
      const ancho = 10 * t * (this.reducido ? 1 : 1.2 - d.vida * 0.2)
      ctx.fillRect((10 * t - ancho) / 2, d.fila * t, ancho, t)
    }
    this.chispas = this.chispas.filter((c) => (c.vida -= dt * 1.2) > 0)
    for (const c of this.chispas) {
      c.vy += 18 * dt
      c.x += c.vx * dt
      c.y += c.vy * dt
      ctx.globalAlpha = c.vida
      ctx.fillStyle = c.color
      ctx.fillRect(c.x * t, c.y * t, t * 0.16, t * 0.16)
    }
    this.rotulos = this.rotulos.filter((r) => (r.vida -= dt) > 0)
    ctx.textAlign = 'center'
    ctx.font = `800 ${t * 0.9}px 'Bricolage Grotesque Variable', sans-serif`
    for (const r of this.rotulos) {
      if (!this.reducido) r.y -= dt * 2
      ctx.globalAlpha = Math.min(1, r.vida)
      ctx.lineWidth = t * 0.18
      ctx.strokeStyle = '#1b1220'
      ctx.strokeText(r.texto, 5 * t, r.y * t)
      ctx.fillStyle = '#ffd66b'
      ctx.fillText(r.texto, 5 * t, r.y * t)
    }
    ctx.restore()
  }
}
