/** Portada del panel: avisos y acceso a cada módulo con su contador. */
import { ArrowRight, BellRing, CircleCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Mascota } from '../componentes/Mascota'
import { usePanel } from './contexto'
import { EncabezadoPanel } from './Encabezado'
import { INICIO, MODULOS } from './modulos'

export function InicioPanel() {
  const { permisos, conteos, avisos } = usePanel()
  const visibles = MODULOS.filter((m) => !m.permiso || permisos.includes(m.permiso))
  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPanel modulo={INICIO} />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 xl:grid-cols-4">
        {visibles.map((m, i) => (
          <li key={m.id} style={{ animationDelay: `${i * 50}ms` }} className="aparece">
            <Link to={`/panel/${m.id}`} className="flex h-full flex-col items-center gap-1 rounded-3xl border border-borde bg-panel p-4 text-center text-texto no-underline transition hover:-translate-y-1 hover:border-maiz">
              <m.icono aria-hidden className="flota size-8 text-esmalte" />
              <b className="font-titulo text-lg">{m.nombre}</b>
              {conteos[m.id] !== undefined && <span className="font-titulo text-3xl font-extrabold text-maiz">{conteos[m.id]}</span>}
              <span className="grow text-xs text-suave">{m.texto}</span>
              <span className="flex items-center gap-1 text-sm font-bold text-maiz">Abrir <ArrowRight aria-hidden className="size-4" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <section aria-label="Avisos" className="grid items-center gap-4 rounded-3xl border border-borde bg-panel p-5 text-center sm:grid-cols-[auto_1fr]">
        <Mascota animo={avisos.length ? 'normal' : 'feliz'} className="mx-auto size-24" />
        <div className="flex flex-col items-center gap-2">
          <h2 className="m-0 flex items-center gap-2 text-xl font-extrabold"><BellRing aria-hidden className="size-5 text-maiz" /> Lo que pide atención</h2>
          {avisos.length ? avisos.map((a) => (
            <Link key={a.ruta} to={`/panel/${a.ruta}`} className="flex w-full max-w-md items-center justify-center gap-2 rounded-xl border border-borde bg-fondo px-3 py-2 text-sm font-bold text-texto no-underline hover:border-maiz">
              {a.texto} <ArrowRight aria-hidden className="size-4 text-esmalte" />
            </Link>
          )) : <p className="m-0 flex items-center gap-2 text-suave"><CircleCheck aria-hidden className="size-5 text-esmalte" /> Todo en orden.</p>}
        </div>
      </section>
    </div>
  )
}
