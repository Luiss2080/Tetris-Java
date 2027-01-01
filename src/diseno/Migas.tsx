/** Migas de pan de las páginas interiores. */
import { Home } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { MENUS } from '../sitio/navegacion'

export function Migas() {
  const { pathname } = useLocation()
  for (const menu of MENUS) {
    const pagina = menu.enlaces.find((e) => e.ruta === pathname)
    if (!pagina) continue
    return (
      <nav aria-label="Migas de pan" className="flex justify-center px-3 pt-4">
        <ol className="m-0 flex list-none items-center gap-2 rounded-full border border-borde bg-panel py-1 pl-1 pr-4 text-xs font-bold">
          <li>
            <Link to="/" aria-label="Ir al inicio" className="grid size-7 place-items-center rounded-full bg-maiz text-fondo">
              <Home aria-hidden className="size-3.5" />
            </Link>
          </li>
          <li className="text-suave">{menu.nombre}</li>
          <li aria-hidden className="text-borde">/</li>
          <li aria-current="page">{pagina.nombre}</li>
        </ol>
      </nav>
    )
  }
  return null
}
