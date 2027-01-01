/** Entrada de la portada. */
import { Play, Swords } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Horizonte } from '../../arte/Horizonte'
import { Horno } from '../../arte/Horno'
import { claseBoton } from '../../componentes/claseBoton'
import { Mascota } from '../../componentes/Mascota'
import { MuroVivo } from './MuroVivo'

const INSIGNIAS = ['Cuenta opcional', 'Pase gratuito', 'Sin anuncios', 'Funciona sin conexión', 'Táctil y teclado']

export function Hero() {
  return (
    <section className="fondo-ladrillos relative overflow-hidden px-4 pb-40 pt-10 sm:pt-14">
      <div className="absolute inset-x-0 bottom-0 flex">
        <Horizonte className="h-auto w-full" />
        <Horizonte className="h-auto w-full max-lg:hidden" />
      </div>
      <div className="relative mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[3fr_2fr]">
        <div className="aparece flex flex-col items-center gap-4 text-center">
          <Mascota animo="feliz" className="flota size-24" />
          <span className="letrero px-4 py-1 text-sm font-bold text-maiz">El horno está encendido</span>
          <h1 className="m-0 text-5xl font-extrabold leading-tight sm:text-7xl">
            Encaja, completa y <span className="teja">hornea</span>
          </h1>
          <p className="m-0 max-w-md text-suave">Siete formas de ladrillo, un muro de diez columnas y un maestro que te enseña a no dejar huecos.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/jugar/maraton" className={`${claseBoton('brasa')} no-underline`}><Play aria-hidden className="size-4" /> Jugar ahora</Link>
            <Link to="/jugar/duelo" className={`${claseBoton('contorno')} no-underline`}><Swords aria-hidden className="size-4" /> Retar al piloto</Link>
          </div>
          <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
            {INSIGNIAS.map((i) => <li key={i} className="rounded-full border border-borde bg-panel px-3 py-1 text-xs font-bold">{i}</li>)}
          </ul>
        </div>
        <div className="flex justify-center"><Horno><MuroVivo /></Horno></div>
      </div>
    </section>
  )
}
