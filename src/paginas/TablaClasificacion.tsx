/** Tabla de posiciones, centrada y con icono por columna. */
import { CalendarDays, Clock, Flame, Medal, Rows3, User } from 'lucide-react'
import { numero, tiempo } from '../componentes/formato'

export interface FilaTabla {
  puesto: number
  usuarioId: number
  nombre: string
  esDemo: number
  puntos: number
  lineas: number
  tiempoMs: number
  fecha: string
}

const COLUMNAS = [['Puesto', Medal], ['Jugador', User], ['Puntos', Flame], ['Líneas', Rows3], ['Tiempo', Clock], ['Fecha', CalendarDays]] as const

export function TablaClasificacion({ filas, mio }: { filas: FilaTabla[]; mio?: number }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-borde bg-panel">
      <table className="w-full border-collapse text-center text-sm tabular-nums sm:text-base">
        <thead>
          <tr className="text-suave">
            {COLUMNAS.map(([t, Icono], i) => (
              <th key={t} className={`p-2 ${i > 2 ? 'max-sm:hidden' : ''}`}>
                <span className="flex items-center justify-center gap-1"><Icono aria-hidden className="size-4 text-esmalte" /> {t}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.usuarioId} className={`border-t border-borde ${f.usuarioId === mio ? 'bg-maiz/15 font-bold' : ''}`}>
              <td className="p-2 font-titulo font-extrabold text-maiz">{f.puesto}</td>
              <td className="p-2">
                {f.nombre}
                {f.esDemo ? <span className="ml-1 rounded-full border border-borde px-1.5 text-xs text-suave">demo</span> : null}
              </td>
              <td className="p-2">{numero(f.puntos)}</td>
              <td className="p-2 max-sm:hidden">{f.lineas}</td>
              <td className="p-2 max-sm:hidden">{tiempo(f.tiempoMs)}</td>
              <td className="whitespace-nowrap p-2 max-sm:hidden">{new Date(f.fecha).toLocaleDateString('es-BO')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
