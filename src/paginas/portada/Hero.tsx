/** Entrada de la portada. */
import { Play, Swords } from 'lucide-react'
import { Link } from 'react-router-dom'
import { claseBoton } from '../../componentes/claseBoton'
import { Mascota } from '../../componentes/Mascota'
import { MuroVivo } from './MuroVivo'

const INSIGNIAS = ['Cuenta opcional', 'Sin anuncios', 'Funciona sin conexión', 'Táctil y teclado']

export function Hero() {
  return (
    <section className="fondo-ladrillos px-4 py-10 sm:py-14">
      <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[3fr_2fr]">
        <div className="aparece flex flex-col items-center gap-4 text-center">
          <Mascota animo="feliz" className="flota size-24" />
          <span className="rounded-full border border-borde bg-panel px-3 py-1 text-sm font-bold text-esmalte">El horno está encendido</span>
          <h1 className="m-0 text-5xl font-extrabold sm:text-6xl">
            Encaja, completa y <span className="text-maiz">hornea</span>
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
        <div className="flex justify-center"><MuroVivo /></div>
      </div>
    </section>
  )
}
