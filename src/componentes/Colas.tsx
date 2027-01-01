import type { Sesion } from '../juego/sesion'
import { Miniatura } from './Miniatura'

export function Reserva({ sesion, alGuardar }: { sesion: Sesion; alGuardar: () => void }) {
  const { juego } = sesion.partida
  return (
    <button type="button" onClick={alGuardar} className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-borde bg-panel p-2 hover:border-maiz" aria-label="Guardar pieza en la reserva">
      <span className="text-xs font-semibold text-suave">Reserva</span>
      <Miniatura tipo={juego.reserva} className={`h-7 w-14 lg:h-10 lg:w-20 ${juego.puedeReservar ? '' : 'opacity-35'}`} />
    </button>
  )
}

export function Siguientes({ sesion, cuantas }: { sesion: Sesion; cuantas: number }) {
  if (!cuantas) return null
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-borde bg-panel p-2">
      <span className="text-xs font-semibold text-suave">Siguientes</span>
      <ol className="m-0 flex list-none gap-1 p-0 lg:flex-col lg:gap-3">
        {sesion.partida.juego.cola.slice(0, cuantas).map((tipo, i) => (
          <li key={i} className={i > 1 ? 'max-lg:hidden' : ''}>
            <Miniatura tipo={tipo} className={i === 0 ? 'h-7 w-14 lg:h-10 lg:w-20' : 'h-6 w-12 opacity-70 lg:h-8 lg:w-16'} />
          </li>
        ))}
      </ol>
    </div>
  )
}
