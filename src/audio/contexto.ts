/** Un único AudioContext, creado tras el primer gesto del usuario. */
let ctx: AudioContext | null = null

export function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function nota(c: AudioContext, frecuencia: number, inicio: number, dur: number, volumen: number, onda: OscillatorType = 'triangle', hasta?: number): void {
  if (volumen <= 0) return
  const osc = c.createOscillator()
  const gan = c.createGain()
  osc.type = onda
  osc.frequency.setValueAtTime(frecuencia, inicio)
  if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, inicio + dur)
  gan.gain.setValueAtTime(0.0001, inicio)
  gan.gain.exponentialRampToValueAtTime(volumen, inicio + 0.008)
  gan.gain.exponentialRampToValueAtTime(0.0001, inicio + dur)
  osc.connect(gan).connect(c.destination)
  osc.start(inicio)
  osc.stop(inicio + dur + 0.02)
}
