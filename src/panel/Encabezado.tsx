/** Migas, icono, etiqueta, título resaltado, texto y acciones de cada módulo. */
import { ChevronRight, House } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Andamio } from '../arte/Andamio'
import type { Modulo } from './modulos'

export function EncabezadoPanel({ modulo, acciones }: { modulo: Modulo; acciones?: ReactNode }) {
  const Icono = modulo.icono
  return (
    <section className="ladrillo cae overflow-hidden p-4 sm:p-5">
      {!acciones && <Andamio className="pointer-events-none absolute -top-1 right-0 h-full w-64 opacity-60 max-lg:hidden" />}
      <nav aria-label="Migas" className="mb-3 flex flex-wrap items-center justify-center gap-1 text-xs text-suave print:hidden lg:justify-start">
        <Link to="/panel" className="flex items-center gap-1 text-suave no-underline hover:text-maiz"><House aria-hidden className="size-3.5" /> Panel</Link>
        <ChevronRight aria-hidden className="size-3" />
        <span>{modulo.grupo}</span>
        <ChevronRight aria-hidden className="size-3" />
        <b className="text-texto">{modulo.nombre}</b>
      </nav>
      <div className="relative flex flex-col items-center gap-4 text-center lg:flex-row lg:text-left">
        <span className="arco grid h-20 w-16 shrink-0 place-items-center border-4 border-[#a8321b] bg-maiz pt-2 text-fondo"><Icono aria-hidden className="size-8" /></span>
        <div className="grow">
          <span className="text-xs font-extrabold uppercase tracking-widest text-esmalte">{modulo.etiqueta}</span>
          <h1 className="m-0 text-3xl font-extrabold">{modulo.titulo} <span className="teja">{modulo.resalte}</span></h1>
          <p className="m-0 text-sm text-suave">{modulo.texto}</p>
        </div>
        {acciones && <div className="flex flex-wrap justify-center gap-2 print:hidden">{acciones}</div>}
      </div>
    </section>
  )
}
