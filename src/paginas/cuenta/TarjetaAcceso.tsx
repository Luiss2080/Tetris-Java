/** Pantalla de dos zonas: escena a un lado y tarjeta con Tito al otro. */
import { ArrowLeft } from 'lucide-react'
import { useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { claseBoton } from '../../componentes/claseBoton'
import { Mascota, type Animo } from '../../componentes/Mascota'
import { Redes } from '../../sitio/Redes'
import { useMirada } from '../../widgets/useMirada'
import { EscenaAcceso } from './EscenaAcceso'

const PESTANAS = [['/ingresar', 'Ingresar'], ['/registro', 'Crear cuenta']] as const

export function TarjetaAcceso({ titulo, texto, error, children }: { titulo: string; texto: string; error?: string; children: ReactNode }) {
  const ruta = useLocation().pathname
  const zona = useRef<HTMLDivElement>(null)
  const [foco, setFoco] = useState<Animo>('normal')
  useMirada(zona)
  const mirar = (e: FocusEvent) => {
    const campo = e.target as HTMLInputElement
    setFoco(campo.type === 'password' ? 'dormido' : campo.tagName === 'INPUT' ? 'feliz' : 'normal')
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <EscenaAcceso />
      <section aria-labelledby="titulo-acceso" className="fondo-brasas flex flex-col items-center justify-center gap-4 px-4 py-6">
        <div className="flex w-full max-w-md items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 font-titulo text-xl font-extrabold text-texto no-underline">
            <img src="/favicon.svg" alt="" className="size-9" /> Hornada
          </Link>
          <Link to="/" className={`${claseBoton('contorno')} text-sm no-underline`}>
            <ArrowLeft aria-hidden className="size-4" /> Ir a la web
          </Link>
        </div>
        <div onFocus={mirar} onBlur={() => setFoco('normal')} className="cae mt-10 w-full max-w-md rounded-t-[10rem] rounded-b-2xl border-4 border-[#a8321b] bg-panel text-center shadow-[0_10px_0_#4a1c12,0_30px_50px_-20px_#000]">
          <div ref={zona} className="-mt-14 flex justify-center">
            <Mascota animo={error ? 'preocupado' : foco} className="size-28 drop-shadow-xl" />
          </div>
          <div className="flex flex-col gap-4 px-5 pb-6 sm:px-8">
            <div>
              <h1 id="titulo-acceso" className="m-0 text-3xl font-extrabold">{titulo}</h1>
              <p className="m-0 mt-1 text-suave">{texto}</p>
            </div>
            {PESTANAS.some(([r]) => r === ruta) && (
              <nav aria-label="Acceso" className="grid grid-cols-2 gap-1 rounded-full bg-fondo p-1">
                {PESTANAS.map(([r, nombre]) => (
                  <Link key={r} to={r} replace aria-current={r === ruta ? 'page' : undefined} className={`flex min-h-10 items-center justify-center rounded-full text-sm font-bold no-underline transition ${r === ruta ? 'bg-maiz text-fondo' : 'text-texto hover:text-maiz'}`}>
                    {nombre}
                  </Link>
                ))}
              </nav>
            )}
            {children}
          </div>
        </div>
        <div className="lg:hidden"><Redes /></div>
      </section>
    </main>
  )
}
