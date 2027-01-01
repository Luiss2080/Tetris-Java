/** Panel desplegable de la cabecera, con flecha, contador y franja inferior. */
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Menu } from '../sitio/navegacion'

export function Panel({ menu, alNavegar }: { menu: Menu; alNavegar: () => void }) {
  const [activo, setActivo] = useState(0)
  const vista = menu.enlaces[activo] ?? menu.enlaces[0]
  const Vista = vista.icono
  return (
    <div className="cae horno-marco w-[40rem] max-w-[calc(100vw-2rem)] overflow-hidden bg-panel text-left">
      <p className="pared m-0 flex items-center justify-center gap-2 py-2 font-titulo text-lg font-extrabold">{menu.nombre} <span className="rounded-md bg-black/45 px-2 text-xs">{menu.enlaces.length}</span></p>
      <div aria-hidden className="cornisa" />
      <div className="grid grid-cols-[1fr_13rem]">
        <div className="p-3">
          <ul className="m-0 flex list-none flex-col p-0">
            {menu.enlaces.map(({ ruta, nombre, detalle, icono: Icono }, i) => (
              <li key={ruta}>
                <Link to={ruta} onClick={alNavegar} onPointerEnter={() => setActivo(i)} onFocus={() => setActivo(i)} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 text-texto no-underline hover:bg-borde">
                  <span className="loseta"><Icono aria-hidden className="size-4 text-maiz transition group-hover:scale-125" /></span>
                  <span>
                    <b className="block text-sm">{nombre}</b>
                    <span className="block text-xs text-suave">{detalle}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div key={vista.ruta} className="aparece flex flex-col items-center justify-center gap-2 border-l border-borde bg-fondo p-4 text-center">
          <span className="arco pared grid h-28 w-24 place-items-center pt-3"><Vista aria-hidden className="flota size-12 text-[#fff7ea]" /></span>
          <b className="font-titulo text-lg">{vista.nombre}</b>
          <span className="text-xs text-suave">{vista.detalle}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-borde px-4 py-2 text-xs text-suave">
        {menu.pie}
        <Link to="/jugar/maraton" onClick={alNavegar} className="flex items-center gap-1 rounded-full bg-maiz px-3 py-1.5 font-bold text-fondo no-underline">
          Jugar ya <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}
