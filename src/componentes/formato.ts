export function tiempo(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 100) / 10)
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`
}

export const numero = (n: number): string => n.toLocaleString('es-BO')

const ESPECIALES: Record<string, string> = {
  ArrowLeft: 'Flecha izquierda', ArrowRight: 'Flecha derecha', ArrowUp: 'Flecha arriba', ArrowDown: 'Flecha abajo',
  Space: 'Espacio', ShiftLeft: 'Mayús izquierda', ShiftRight: 'Mayús derecha', ControlLeft: 'Ctrl izquierdo', Enter: 'Intro',
}

export const nombreTecla = (codigo: string): string => ESPECIALES[codigo] ?? codigo.replace(/^(Key|Digit)/, '')
