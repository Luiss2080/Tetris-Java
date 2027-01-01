/** Puntos por hilada y ritmo de caída, tomados de las reglas. */
import { Layers } from 'lucide-react'
import { PUNTOS } from '../../motor/juego'
import { msPorFila } from '../../motor/modos'
import { Contador } from '../../ui/Contador'
import { Seccion } from './Seccion'

const NOMBRES = ['Una hilada', 'Dos hiladas', 'Tres hiladas', 'Cuatro de golpe']
const NIVELES = [1, 3, 5, 7, 10, 13, 16]

export function Puntos() {
  return (
    <Seccion id="puntos" fondo="plano" etiqueta="Reglas claras" titulo="Puntos y" resalte="ritmo" texto="Cuantas más hiladas a la vez, más vale. Y cada diez, el horno calienta más.">
      <ul className="m-0 grid w-full list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
        {PUNTOS.slice(1).map((p, i) => (
          <li key={p} className="group flex flex-col items-center gap-1 rounded-3xl border border-borde bg-fondo p-4 text-center transition hover:-translate-y-1 hover:border-maiz">
            <Layers aria-hidden className="size-7 text-brasa transition group-hover:scale-125" />
            <b className="font-titulo text-4xl text-maiz"><Contador hasta={p} /></b>
            <span className="text-sm text-suave">{NOMBRES[i]}</span>
          </li>
        ))}
      </ul>
      <figure className="m-0 flex w-full flex-col items-center gap-3 rounded-3xl border border-borde bg-fondo p-5">
        <div className="flex h-40 w-full items-end justify-center gap-2 sm:gap-5">
          {NIVELES.map((n) => (
            <div key={n} className="flex h-full w-12 flex-col items-center justify-end gap-1 text-center">
              <span className="text-xs text-suave">{msPorFila(n)}</span>
              <span style={{ height: `${(msPorFila(n) / msPorFila(1)) * 75}%` }} className="w-full rounded-t-lg bg-[linear-gradient(var(--maiz),var(--brasa))]" />
              <span className="text-xs font-bold">N{n}</span>
            </div>
          ))}
        </div>
        <figcaption className="text-sm text-suave">Milisegundos que tarda una pieza en bajar una fila, por nivel.</figcaption>
      </figure>
    </Seccion>
  )
}
