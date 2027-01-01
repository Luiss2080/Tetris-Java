/** Encargos del día como órdenes de trabajo clavadas en el tablón. */
import { CircleCheck, Hammer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { claseBoton } from '../../componentes/claseBoton'
import type { Almacen } from '../../persistencia/almacen'
import { encargosDe, leerAvance } from '../../taller/encargos'

export function Encargos({ almacen, fecha }: { almacen: Almacen; fecha: Date }) {
  const avance = leerAvance(almacen, fecha)
  return (
    <section aria-label="Encargos del día" className="flex w-full flex-col items-center gap-4">
      <h2 className="letrero m-0 px-5 py-2 text-2xl font-extrabold">Encargos de hoy</h2>
      <ul className="m-0 grid w-full list-none gap-5 p-0 sm:grid-cols-3">
        {encargosDe(fecha).map((e, i) => {
          const listo = avance.pagados.includes(e.id)
          const valor = Math.min(e.meta, avance.valores[e.medida])
          return (
            <li key={e.id} style={{ animationDelay: `${i * 100}ms` }} className="ladrillo alzar cae flex flex-col items-center gap-2 p-5 text-center">
              {listo ? <CircleCheck aria-hidden className="size-9 text-esmalte" /> : <Hammer aria-hidden className="flota size-9 text-maiz" />}
              <b className="grow font-titulo text-lg">{e.texto}</b>
              <progress value={valor} max={e.meta} aria-label={e.texto} className="h-2 w-full" />
              <span className="text-sm tabular-nums text-suave">{listo ? 'Cumplido' : `${valor} de ${e.meta}`} · {e.xp} puntos de obra</span>
            </li>
          )
        })}
      </ul>
      <Link to="/jugar/maraton" className={claseBoton('brasa')}>Ir a la obra</Link>
    </section>
  )
}
