/** Efectos propios: golpes de barro, crepitar del horno y campanitas. */
import { audio, nota } from './contexto'

export type Efecto = 'mover' | 'rotar' | 'fijar' | 'linea' | 'cuarteto' | 'reserva' | 'nivel' | 'logro' | 'fin' | 'victoria' | 'escombro'

type Golpe = [freq: number, retraso: number, dur: number, onda?: OscillatorType, hasta?: number]

const PARTITURAS: Record<Efecto, Golpe[]> = {
  mover: [[220, 0, 0.04, 'sine', 180]],
  rotar: [[392, 0, 0.06, 'triangle', 523]],
  fijar: [[150, 0, 0.09, 'square', 70]],
  linea: [[523, 0, 0.1], [698, 0.07, 0.14]],
  cuarteto: [[440, 0, 0.1], [587, 0.08, 0.1], [740, 0.16, 0.1], [880, 0.24, 0.3]],
  reserva: [[330, 0, 0.08, 'sine', 494]],
  nivel: [[392, 0, 0.1], [523, 0.1, 0.1], [659, 0.2, 0.2]],
  logro: [[659, 0, 0.12, 'sine'], [988, 0.1, 0.35, 'sine']],
  fin: [[294, 0, 0.2, 'sawtooth'], [220, 0.18, 0.25, 'sawtooth'], [147, 0.38, 0.5, 'sawtooth', 110]],
  victoria: [[494, 0, 0.12], [622, 0.1, 0.12], [740, 0.2, 0.12], [988, 0.32, 0.4]],
  escombro: [[90, 0, 0.18, 'sawtooth', 60]],
}

export function sonar(efecto: Efecto, volumen: number): void {
  const c = volumen > 0 ? audio() : null
  if (!c) return
  const fuerte = PARTITURAS[efecto][0][3]
  const ganancia = volumen * (fuerte === 'square' || fuerte === 'sawtooth' ? 0.08 : 0.16)
  for (const [f, retraso, dur, onda, hasta] of PARTITURAS[efecto]) {
    nota(c, f, c.currentTime + retraso, dur, ganancia, onda, hasta)
  }
}
