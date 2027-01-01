/** Pie completo: banda, marca y redes, columnas con iconos, contacto y fila legal. */
import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Horizonte } from '../arte/Horizonte'
import { Redes } from '../sitio/Redes'
import { MENUS } from '../sitio/navegacion'
import { BandaPie } from './BandaPie'
import { Contacto } from './Contacto'

const LEGALES = [['/privacidad', 'Privacidad'], ['/terminos', 'Términos'], ['/cookies', 'Cookies'], ['/creditos', 'Créditos']]

export function Pie({ alPreguntar }: { alPreguntar: () => void }) {
  const columnas = MENUS.filter((m) => m.id !== 'hornada')
  return (
    <footer className="fondo-plano relative">
      <div aria-hidden className="flex items-end bg-fondo">
        <Horizonte className="h-auto w-full" />
        <Horizonte className="h-auto w-full max-lg:hidden" />
      </div>
      <div aria-hidden className="cornisa" />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-24 pt-10">
        <BandaPie alPreguntar={alPreguntar} />
        <div className="flex flex-wrap justify-center gap-x-14 gap-y-8 text-center">
          <div className="flex max-w-72 flex-col items-center gap-3">
            <span className="arco pared grid h-24 w-20 place-items-center pt-2"><img src="/favicon.svg" alt="" className="size-14" /></span>
            <b className="font-titulo text-2xl">Hornada</b>
            <p className="m-0 text-sm text-suave">Encaja ladrillos, completa hiladas y aprende a no dejar huecos.</p>
            <Redes />
          </div>
          {columnas.map((m) => (
            <nav key={m.id} aria-label={m.nombre} className="ladrillo flex flex-col items-center gap-3 p-4 max-sm:w-[46%]">
              <h3 className="m-0 flex items-center gap-2 text-base font-extrabold">
                <span aria-hidden className="size-2 rounded-sm bg-brasa" /> {m.nombre}
              </h3>
              <ul className="m-0 flex list-none flex-col items-center gap-2 p-0">
                {m.enlaces.map(({ ruta, nombre, icono: Icono }) => (
                  <li key={ruta}>
                    <Link to={ruta} className="group flex min-h-8 items-center gap-2 text-sm text-texto no-underline hover:text-maiz">
                      <Icono aria-hidden className="size-4 text-esmalte transition group-hover:scale-125" /> {nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <Contacto />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-borde pt-4 text-xs text-suave">
          <span>© {new Date().getFullYear()} Hornada · código con licencia MIT</span>
          {LEGALES.map(([ruta, nombre]) => <Link key={ruta} to={ruta} className="py-2 text-suave hover:text-maiz">{nombre}</Link>)}
          <Link to="/novedades" className="py-2 text-suave hover:text-maiz">Novedades</Link>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Volver arriba" className="grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-maiz text-fondo">
            <ArrowUp aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  )
}
