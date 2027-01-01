/** «La siesta del hornero»: melodía original en 6/8, sintetizada en bucle. */
import { audio, nota } from './contexto'

// Semitonos respecto a La3; null es silencio. Composición propia.
const MELODIA: (number | null)[] = [
  5, null, 8, 10, null, 8, 12, null, 10, 8, null, 5,
  3, null, 5, 8, null, 10, 8, 5, 3, 5, null, null,
  12, null, 15, 17, null, 15, 12, null, 10, 12, null, 8,
  10, 8, 5, 3, null, 5, 8, null, 3, 5, null, null,
]
const BAJO = [-7, -4, -9, -7, -2, -4, -9, -7]
const PULSO = 0.21
const hz = (semitono: number) => 220 * 2 ** (semitono / 12)

let reloj: number | undefined
let paso = 0
let siguiente = 0
let volumen = 0.3

export function ajustarVolumen(v: number): void {
  volumen = v
}

export function detenerMusica(): void {
  clearInterval(reloj)
  reloj = undefined
}

export function tocarMusica(): void {
  const c = volumen > 0 ? audio() : null
  if (!c || reloj !== undefined) return
  siguiente = c.currentTime + 0.05
  reloj = window.setInterval(() => {
    siguiente = Math.max(siguiente, c.currentTime)
    while (siguiente < c.currentTime + 0.3) {
      const m = MELODIA[paso % MELODIA.length]
      if (m !== null) nota(c, hz(m), siguiente, PULSO * 1.6, volumen * 0.07)
      if (paso % 3 === 0) nota(c, hz(BAJO[Math.floor(paso / 6) % BAJO.length] - 12), siguiente, PULSO * 2.4, volumen * 0.09, 'sine')
      siguiente += PULSO
      paso++
    }
  }, 100)
}
