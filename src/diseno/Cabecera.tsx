/** Cabecera mínima; el tramo 2 la sustituye por la completa. */
import { Award, Home, Settings, Trophy } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

const ENLACES = [
  ['/', 'Jugar', Home],
  ['/records', 'Récords', Trophy],
  ['/logros', 'Logros', Award],
  ['/opciones', 'Opciones', Settings],
] as const

export function Cabecera() {
  return (
    <header className="border-b border-borde bg-panel/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-1.5">
        <Link to="/" className="flex items-center gap-2 font-titulo text-xl font-extrabold text-texto no-underline">
          <img src="/favicon.svg" alt="" className="size-8" />
          <span className="max-sm:sr-only">Hornada</span>
        </Link>
        <nav aria-label="Principal" className="flex gap-1">
          {ENLACES.map(([ruta, nombre, Icono]) => (
            <NavLink key={ruta} to={ruta} end className={({ isActive }) => `flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold no-underline transition ${isActive ? 'bg-maiz text-fondo' : 'text-texto hover:bg-borde'}`}>
              <Icono aria-hidden className="size-4" />
              <span className="max-sm:sr-only">{nombre}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
