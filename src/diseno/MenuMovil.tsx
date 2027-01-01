/** Menú a pantalla completa, dibujado fuera de la cabecera (el desenfoque atraparía lo fijo). */
import { ChevronDown, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Horizonte } from '../arte/Horizonte'
import { claseBoton } from '../componentes/claseBoton'
import { MENUS } from '../sitio/navegacion'
import { Redes } from '../sitio/Redes'
import { useCapa } from '../ui/useCapa'

export function MenuMovil({ alCerrar }: { alCerrar: () => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const [seccion, setSeccion] = useState<string | null>('modos')
  useCapa(caja, true, alCerrar, { bloquear: true })

  return createPortal(
    <div ref={caja} role="dialog" aria-modal="true" aria-label="Menú" style={{ backgroundColor: 'var(--fondo)' }} className="aparece fondo-ladrillos fixed inset-0 z-50 flex flex-col gap-3 overflow-y-auto bg-fondo p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-titulo text-xl font-extrabold">
          <img src="/favicon.svg" alt="" className="size-8" /> Hornada
        </span>
        <button type="button" onClick={alCerrar} aria-label="Cerrar menú" className="grid size-11 cursor-pointer place-items-center rounded-xl border border-borde bg-panel text-texto">
          <X aria-hidden className="size-6" />
        </button>
      </div>
      <Link to="/jugar/maraton" onClick={alCerrar} className={`${claseBoton('brasa')} shrink-0 no-underline`}>Jugar ahora</Link>
      {MENUS.map((m) => (
        <div key={m.id} className="ladrillo shrink-0 pt-1">
          <button type="button" aria-expanded={seccion === m.id} onClick={() => setSeccion(seccion === m.id ? null : m.id)} className="flex min-h-12 w-full cursor-pointer items-center justify-between border-0 bg-transparent px-4 font-titulo text-base font-extrabold text-texto">
            <span>{m.nombre} <span className="text-xs text-suave">({m.enlaces.length})</span></span>
            <ChevronDown aria-hidden className={`size-4 transition ${seccion === m.id ? 'rotate-180 text-maiz' : ''}`} />
          </button>
          {seccion === m.id && (
            <ul className="m-0 list-none px-2 pb-2">
              {m.enlaces.map(({ ruta, nombre, icono: Icono }) => (
                <li key={ruta}>
                  <Link to={ruta} onClick={alCerrar} className="flex min-h-11 items-center gap-3 rounded-xl px-2 font-semibold text-texto no-underline active:bg-borde">
                    <span className="loseta"><Icono aria-hidden className="size-4 text-maiz" /></span> {nombre}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <Horizonte className="mt-auto h-auto w-full shrink-0" />
      <div className="pt-2"><Redes /></div>
    </div>,
    document.body,
  )
}
