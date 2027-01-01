/** Botonera para pantallas táctiles. */
import { ArrowDown, ArrowLeft, ArrowRight, ChevronsDown, Archive, RotateCcw, RotateCw } from 'lucide-react'
import type { Orden } from '../persistencia/ajustes'

const BOTONES: [Orden, string, typeof ArrowDown, string][] = [
  ['izq', 'Izquierda', ArrowLeft, 'bg-panel'],
  ['abajo', 'Bajar', ArrowDown, 'bg-panel'],
  ['der', 'Derecha', ArrowRight, 'bg-panel'],
  ['rotarInv', 'Rotar al revés', RotateCcw, 'bg-panel'],
  ['reserva', 'Guardar', Archive, 'bg-maiz text-fondo'],
  ['caida', 'Soltar', ChevronsDown, 'bg-brasa text-fondo'],
  ['rotar', 'Rotar', RotateCw, 'bg-esmalte text-fondo'],
]

export function Tactil({ pulsar, soltar }: { pulsar: (o: Orden) => void; soltar: (o: Orden) => void }) {
  return (
    <div className="grid w-full max-w-md touch-none grid-cols-12 gap-1.5 select-none lg:hidden">
      {BOTONES.map(([orden, nombre, Icono, color], i) => (
        <button
          key={orden}
          type="button"
          aria-label={nombre}
          onPointerDown={(e) => {
            e.preventDefault()
            pulsar(orden)
          }}
          onPointerUp={() => soltar(orden)}
          onPointerLeave={() => soltar(orden)}
          onPointerCancel={() => soltar(orden)}
          onClick={(e) => e.detail === 0 && (pulsar(orden), soltar(orden))}
          onContextMenu={(e) => e.preventDefault()}
          className={`grid h-13 place-items-center rounded-xl border border-borde active:scale-95 ${color} ${i < 3 ? 'col-span-4' : 'col-span-3'}`}
        >
          <Icono aria-hidden className="size-6" />
        </button>
      ))}
    </div>
  )
}
