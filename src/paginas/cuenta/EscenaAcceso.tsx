/** Zona izquierda del acceso: titular, tres ventajas, un muro dibujado y las redes. */
import { CalendarDays, CloudUpload, Trophy } from 'lucide-react'
import { Horizonte } from '../../arte/Horizonte'
import { Redes } from '../../sitio/Redes'

const VENTAJAS = [
  { icono: CloudUpload, titulo: 'Tu progreso', texto: 'Récords, logros y ajustes en cualquier equipo.', color: 'text-esmalte' },
  { icono: Trophy, titulo: 'Clasificación', texto: 'Cada marca se comprueba jugada por jugada.', color: 'text-maiz' },
  { icono: CalendarDays, titulo: 'Reto diario', texto: 'Las mismas piezas para todos, cada día.', color: 'text-brasa' },
]

/** Muro escalonado con los tres colores de la marca. */
const LADRILLOS = ['brasa', 'maiz', 'esmalte', 'maiz', 'brasa', 'esmalte', 'brasa', 'maiz']

export function EscenaAcceso() {
  return (
    <section aria-label="Lo que te da una cuenta" className="fondo-ladrillos relative flex flex-col items-center justify-center gap-7 overflow-hidden px-4 py-8 text-center max-lg:hidden lg:px-10">
      <p className="m-0 rounded-full border border-borde bg-panel px-3 py-1 text-sm font-bold text-esmalte">Tu horno, donde vayas</p>
      <p className="m-0 font-titulo text-5xl font-extrabold leading-tight xl:text-6xl">
        Cada muro <span className="teja mt-1">queda anotado.</span>
      </p>
      <ul className="m-0 grid w-full max-w-2xl list-none grid-cols-3 gap-3 p-0">
        {VENTAJAS.map(({ icono: Icono, titulo, texto, color }, i) => (
          <li key={titulo} style={{ animationDelay: `${i * 110}ms` }} className="ladrillo alzar cae group flex flex-col items-center gap-2 p-4">
            <Icono aria-hidden className={`flota size-8 ${color}`} />
            <b className="font-titulo text-lg">{titulo}</b>
            <span className="text-sm text-suave">{texto}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="flex w-full max-w-md flex-col items-center gap-1.5">
        {[3, 5, 7].map((n, fila) => (
          <div key={n} className="flex gap-1.5">
            {Array.from({ length: n }, (_, i) => (
              <span key={i} style={{ background: `var(--${LADRILLOS[(i + fila * 2) % LADRILLOS.length]})`, animationDelay: `${(3 - fila) * 120 + i * 40}ms` }} className="cae h-6 w-12 rounded-[4px] shadow-lg" />
            ))}
          </div>
        ))}
      </div>
      <Horizonte className="h-24 w-full max-w-2xl" />
      <Redes />
    </section>
  )
}
