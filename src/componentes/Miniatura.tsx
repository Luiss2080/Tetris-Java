/** Vista de una pieza en SVG (siguientes y reserva). */
import { COLORES, COLORES_DALTONISMO } from '../dibujo/colores'
import { celdas, TIPOS, type Tipo } from '../motor/piezas'
import { useAjustes } from '../estado/contexto'

export function Miniatura({ tipo, className = '' }: { tipo: Tipo | null; className?: string }) {
  const { ajustes } = useAjustes()
  if (!tipo) return <svg viewBox="0 0 4 2" className={className} role="img" aria-label="Vacío" />
  const puntos = celdas({ tipo, x: 0, y: 0, rot: 0 })
  const filas = puntos.map(([f]) => f)
  const columnas = puntos.map(([, c]) => c)
  const ancho = Math.max(...columnas) - Math.min(...columnas) + 1
  const x0 = Math.min(...columnas) - (4 - ancho) / 2
  return (
    <svg viewBox={`${x0} ${Math.min(...filas)} 4 2`} className={className} role="img" aria-label={`Pieza ${tipo}`}>
      {puntos.map(([f, c]) => (
        <g key={`${f}-${c}`}>
          <rect x={c + 0.05} y={f + 0.05} width="0.9" height="0.9" rx="0.14" fill={(ajustes.daltonismo ? COLORES_DALTONISMO : COLORES[ajustes.tema])[TIPOS.indexOf(tipo)]} />
          <rect x={c + 0.14} y={f + 0.12} width="0.72" height="0.12" fill="#fff" opacity=".35" />
        </g>
      ))}
    </svg>
  )
}
