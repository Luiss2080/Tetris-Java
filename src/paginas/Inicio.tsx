import { Flame, Hourglass, Leaf, Swords, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { claseBoton } from '../componentes/claseBoton'
import { Segmentos } from '../componentes/Campos'
import { Mascota } from '../componentes/Mascota'
import { useAjustes } from '../estado/contexto'
import { NIVELES_IA, type NivelIA } from '../ia/niveles'
import { MODOS, type Modo } from '../motor/modos'
import { Encabezado } from './Encabezado'

const ICONOS: Record<Modo, typeof Flame> = { maraton: Flame, sprint: Timer, ultra: Hourglass, zen: Leaf, duelo: Swords }
const TONOS = ['text-brasa', 'text-maiz', 'text-esmalte']

export function Inicio() {
  const { ajustes, cambiar } = useAjustes()
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-8">
      <Mascota animo="feliz" className="flota size-28" />
      <Encabezado etiqueta="El horno está encendido" titulo="Encaja, completa y" resalte="hornea" texto="Siete formas de ladrillo, un muro de diez columnas y un maestro que te enseña a no dejar huecos." />
      <ul className="m-0 grid w-full list-none grid-cols-1 gap-4 p-0 sm:grid-cols-6">
        {(Object.keys(MODOS) as Modo[]).map((modo, i) => {
          const Icono = ICONOS[modo]
          return (
            <li key={modo} style={{ animationDelay: `${i * 80}ms` }} className={`aparece group flex flex-col items-center gap-3 rounded-3xl border border-borde bg-panel p-5 text-center transition hover:-translate-y-1 hover:border-maiz hover:shadow-2xl ${i < 3 ? 'sm:col-span-2' : 'sm:col-span-3'}`}>
              <Icono aria-hidden className={`size-10 transition group-hover:scale-125 ${TONOS[i % 3]}`} />
              <h2 className="m-0 text-2xl font-extrabold">{MODOS[modo].nombre}</h2>
              <p className="m-0 grow text-suave">{MODOS[modo].lema}</p>
              <Link to={`/jugar/${modo}`} className={claseBoton((['brasa', 'maiz', 'esmalte'] as const)[i % 3])}>
                Jugar {MODOS[modo].nombre}
              </Link>
            </li>
          )
        })}
      </ul>
      <section className="flex w-full flex-col items-center gap-3 rounded-3xl border border-borde bg-panel p-5 text-center">
        <h2 className="m-0 text-2xl font-extrabold">Tu rival en el duelo</h2>
        <Segmentos etiqueta="Nivel del piloto" valor={ajustes.nivelIA} alElegir={(nivelIA) => cambiar({ nivelIA })} opciones={(Object.keys(NIVELES_IA) as NivelIA[]).map((n) => [n, NIVELES_IA[n].nombre])} />
        <p className="m-0 text-suave">{NIVELES_IA[ajustes.nivelIA].detalle}</p>
      </section>
    </div>
  )
}
