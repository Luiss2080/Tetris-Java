/** Lectura útil de la partida: estrellas, ritmo, precisión y el siguiente objetivo. */
import { Star } from 'lucide-react'
import type { Resumen } from '../juego/cierre'
import type { Sesion } from '../juego/sesion'
import { textoMeta } from '../taller/campania'
import { numero } from './formato'

function consejo({ partida, sumaNotas, calificadas, reservas }: Sesion): string {
  if (calificadas && sumaNotas / calificadas < 60) return 'Consejo: activa la pista (H) y deja menos huecos.'
  if (!reservas && partida.piezas > 15) return 'Consejo: guarda con C la barra larga para una hornada completa.'
  if (partida.juego.lineas > 7 && !partida.cuartetos) return 'Consejo: deja un pozo a un lado y llénalo con la barra.'
  return 'Buen ritmo: prueba a subir la dificultad o el nivel inicial.'
}

export function ResumenFin({ sesion, resumen }: { sesion: Sesion; resumen: Resumen }) {
  const { partida, sumaNotas, calificadas } = sesion
  const { obra } = partida.config
  const segundos = partida.tiempoMs / 1000
  const detalle = [
    ['Piezas por segundo', segundos ? (partida.piezas / segundos).toFixed(2).replace('.', ',') : '0'],
    ['Mejor racha', numero(partida.mejorCombo)],
    ['Hornadas completas', numero(partida.cuartetos)],
    ...(calificadas ? [['Nota media', `${Math.round(sumaNotas / calificadas)} de 100`]] : []),
  ]
  return (
    <>
      {obra && (
        <div className="flex flex-col items-center gap-1">
          <span role="img" aria-label={`${resumen.estrellas ?? 0} de 3 estrellas`} className="flex gap-2">
            {[1, 2, 3].map((i) => <Star key={i} aria-hidden style={{ animationDelay: `${i * 180}ms` }} className={`aparece size-9 ${i <= (resumen.estrellas ?? 0) ? 'fill-maiz text-maiz' : 'text-borde'}`} />)}
          </span>
          {!resumen.ganada && <p className="m-0 text-sm font-bold">Llegaste a {numero(partida.avanceObra)} de {textoMeta(obra.tipo, obra.valor)}.</p>}
        </div>
      )}
      <dl className="m-0 flex w-full flex-col text-sm">
        {detalle.map(([n, v]) => (
          <div key={n} className="flex justify-between border-b border-borde py-1">
            <dt className="text-suave">{n}</dt>
            <dd className="m-0 font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {!sesion.reproductor && !sesion.usoPiloto && <p className="m-0 text-sm text-suave">{consejo(sesion)}</p>}
    </>
  )
}
