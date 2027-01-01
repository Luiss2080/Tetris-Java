/** Menú de «cuenta» sin cuentas: cifras guardadas en este equipo. */
import { Award, Settings, Trophy, User } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { numero } from '../componentes/formato'
import { useAjustes } from '../estado/contexto'
import { conseguidos, leerEstadisticas, LOGROS } from '../persistencia/progreso'
import { useCapa } from '../ui/useCapa'

const ACCESOS = [['/records', 'Mis récords', Trophy], ['/logros', 'Mis logros', Award], ['/opciones', 'Mis ajustes', Settings]] as const

export function MiHorno() {
  const { almacen } = useAjustes()
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useCapa(caja, abierto, cerrar, { atrapar: false })
  const e = leerEstadisticas(almacen)

  return (
    <div ref={caja} className="relative" onBlur={(ev) => !ev.currentTarget.contains(ev.relatedTarget) && cerrar()}>
      <button type="button" aria-expanded={abierto} aria-label="Mi horno" onClick={() => setAbierto((a) => !a)} className="grid size-10 cursor-pointer place-items-center rounded-full border border-borde bg-panel text-texto hover:border-maiz">
        <User aria-hidden className="size-4" />
      </button>
      {abierto && (
        <div className="aparece absolute right-0 top-[calc(100%+0.75rem)] z-50 flex w-72 flex-col gap-2 rounded-3xl border border-borde bg-panel p-3 text-center shadow-2xl">
          <b className="font-titulo text-lg">Mi horno</b>
          <dl className="m-0 grid grid-cols-3 gap-1">
            {[['Partidas', numero(e.partidas)], ['Líneas', numero(e.lineas)], ['Logros', `${conseguidos(e).length}/${LOGROS.length}`]].map(([n, v]) => (
              <div key={n} className="flex flex-col-reverse rounded-xl bg-fondo p-2">
                <dt className="text-xs text-suave">{n}</dt>
                <dd className="m-0 font-titulo text-xl font-extrabold text-maiz">{v}</dd>
              </div>
            ))}
          </dl>
          {ACCESOS.map(([ruta, nombre, Icono]) => (
            <Link key={ruta} to={ruta} onClick={cerrar} className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold text-texto no-underline hover:bg-borde">
              <Icono aria-hidden className="size-4 text-esmalte" /> {nombre}
            </Link>
          ))}
          <p className="m-0 text-xs text-suave">Sin cuenta: estos datos no salen de tu navegador.</p>
        </div>
      )}
    </div>
  )
}
