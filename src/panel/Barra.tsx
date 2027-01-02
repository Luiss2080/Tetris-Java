/** Menú lateral por categorías plegables con contadores; se puede reducir a iconos. */
import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { NOMBRE_ROL } from '../compartido/cuentas'
import { useCuenta } from '../cuenta/contexto'
import { usePanel } from './contexto'
import { DETALLE_GRUPO, GRUPOS, INICIO, MODULOS, type Modulo } from './modulos'

export function Barra({ plegada, alPlegar, alNavegar }: { plegada: boolean; alPlegar?: () => void; alNavegar?: () => void }) {
  const { permisos, conteos } = usePanel()
  const { usuario, salir } = useCuenta()
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({})

  const enlace = (m: Modulo) => (
    <li key={m.id}>
      <NavLink to={m.id ? `/panel/${m.id}` : '/panel'} end onClick={alNavegar} title={m.nombre} aria-label={m.nombre}
        className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold no-underline transition ${isActive ? 'bg-maiz text-fondo shadow-[0_4px_0_color-mix(in_oklab,var(--maiz)_45%,#000)]' : 'text-texto hover:bg-borde'} ${plegada ? 'justify-center' : ''}`}>
        <m.icono aria-hidden className="size-5 shrink-0" />
        {!plegada && <span className="grow">{m.nombre}</span>}
        {!plegada && conteos[m.id] !== undefined && <span className="rounded-full bg-black/25 px-2 text-xs tabular-nums">{conteos[m.id]}</span>}
      </NavLink>
    </li>
  )

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <Link to="/" title="Ir a la web" onClick={alNavegar} className="flex items-center justify-center gap-2 font-titulo text-xl font-extrabold text-texto no-underline">
        <img src="/favicon.svg" alt="" className="size-9" /> {!plegada && 'Hornada'}
        {plegada && <span className="sr-only">Ir a la web</span>}
      </Link>
      <nav aria-label="Panel" className="flex grow flex-col gap-2">
        <ul className="m-0 list-none p-0">{enlace(INICIO)}</ul>
        {GRUPOS.map((grupo) => {
          const propios = MODULOS.filter((m) => m.grupo === grupo && (!m.permiso || permisos.includes(m.permiso)))
          if (!propios.length) return null
          const abierto = plegada || !cerrados[grupo]
          return (
            <section key={grupo} className={plegada ? 'border-t border-borde pt-2' : 'ladrillo p-1.5 pt-2.5'}>
              {!plegada && (
                <button type="button" aria-expanded={abierto} onClick={() => setCerrados((c) => ({ ...c, [grupo]: abierto }))} className="flex min-h-9 w-full cursor-pointer items-center justify-between border-0 bg-transparent px-3 text-xs font-extrabold uppercase tracking-widest text-esmalte">
                  <span className="text-left">{grupo}<small className="block font-semibold normal-case tracking-normal text-suave">{DETALLE_GRUPO[grupo]}</small></span> <span className="flex items-center gap-1">{propios.length}<ChevronDown aria-hidden className={`size-4 transition ${abierto ? '' : '-rotate-90'}`} /></span>
                </button>
              )}
              {abierto && <ul className={`m-0 flex list-none flex-col gap-1 p-0 ${plegada ? '' : 'ml-3 border-l-2 border-dashed border-borde pl-1.5'}`}>{propios.map(enlace)}</ul>}
            </section>
          )
        })}
      </nav>
      {usuario && (
        <div className={`flex items-center gap-2 rounded-xl border border-borde bg-fondo p-2 ${plegada ? 'flex-col' : ''}`}>
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-maiz font-titulo text-sm font-extrabold text-fondo">{usuario.nombre.slice(0, 2).toUpperCase()}</span>
          {!plegada && <span className="min-w-0 grow text-xs"><b className="block truncate">{usuario.nombre}</b><span className="flex items-center gap-1 text-suave"><i aria-hidden className="size-2 rounded-full bg-esmalte" />{NOMBRE_ROL[usuario.rol]}</span></span>}
          <button type="button" onClick={() => void salir().catch(() => {})} aria-label="Cerrar sesión" title="Cerrar sesión" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-borde bg-panel text-brasa hover:border-brasa"><LogOut aria-hidden className="size-4" /></button>
        </div>
      )}
      {alPlegar && (
        <button type="button" onClick={alPlegar} aria-pressed={plegada} aria-label={plegada ? 'Ampliar el menú' : 'Reducir el menú'} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-borde bg-fondo text-sm font-bold text-texto hover:border-maiz">
          {plegada ? <PanelLeftOpen aria-hidden className="size-5" /> : <><PanelLeftClose aria-hidden className="size-5" /> Reducir</>}
        </button>
      )}
    </div>
  )
}
