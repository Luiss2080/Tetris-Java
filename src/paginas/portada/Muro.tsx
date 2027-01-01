/** Muro dibujado en SVG, con una jugada resaltada opcional. */
import { COLORES } from '../../dibujo/colores'
import { useAjustes } from '../../estado/contexto'
import { celdas, TIPOS, type Pieza } from '../../motor/piezas'
import type { Rejilla } from '../../motor/tablero'

interface Props {
  rejilla: Rejilla
  pieza?: Pieza
  desde?: number
  etiqueta: string
  className?: string
}

export function Muro({ rejilla, pieza, desde = 0, etiqueta, className = '' }: Props) {
  const colores = COLORES[useAjustes().ajustes.tema]
  const filas = rejilla.slice(desde)
  return (
    <svg viewBox={`0 0 100 ${filas.length * 10}`} role="img" aria-label={etiqueta} className={`pozo rounded-xl border border-borde ${className}`}>
      {filas.flatMap((fila, y) => fila.map((v, x) => v > 0 && <rect key={`${x}-${y}`} x={x * 10 + 0.5} y={y * 10 + 0.5} width="9" height="9" rx="1.5" fill={colores[v - 1]} />))}
      {pieza && celdas(pieza).map(([f, c]) => (
        <rect key={`p${f}-${c}`} x={c * 10 + 1} y={(f - desde) * 10 + 1} width="8" height="8" rx="1.5" fill={colores[TIPOS.indexOf(pieza.tipo)]} stroke="var(--texto)" strokeWidth="1" />
      ))}
    </svg>
  )
}
