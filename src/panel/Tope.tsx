/** Cabecera del panel: buscador, avisos, fecha y perfil. */
import { Bell, CalendarDays, Globe, LogOut, Menu, Search, User } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { NOMBRE_ROL } from '../compartido/cuentas'
import { useCuenta } from '../cuenta/contexto'
import { useCapa } from '../ui/useCapa'
import { Avatar } from './Adornos'
import { usePanel } from './contexto'

const REDONDO = 'boton-obra relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-t-full rounded-b-lg border border-borde bg-panel text-texto hover:border-maiz'
const FILA = 'flex items-center gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-sm font-bold text-texto no-underline hover:bg-borde'

function Desplegable({ etiqueta, boton, children }: { etiqueta: string; boton: ReactNode; children: (cerrar: () => void) => ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useCapa(caja, abierto, cerrar, { atrapar: false })
  return (
    <div ref={caja} className="static sm:relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && cerrar()}>
      <button type="button" aria-expanded={abierto} aria-label={etiqueta} onClick={() => setAbierto((a) => !a)} className={REDONDO}>{boton}</button>
      {abierto && (
        <div className="cae horno-marco absolute right-3 top-[calc(100%+0.4rem)] z-40 flex w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-1 bg-panel p-3 sm:right-0">
          {children(cerrar)}
        </div>
      )}
    </div>
  )
}

export function Tope({ alMenu, alBuscar }: { alMenu: () => void; alBuscar: () => void }) {
  const { usuario, salir } = useCuenta()
  const { avisos } = usePanel()
  const [ahora, setAhora] = useState(() => new Date())
  useEffect(() => {
    const reloj = setInterval(() => setAhora(new Date()), 30_000)
    return () => clearInterval(reloj)
  }, [])
  const fecha = ahora.toLocaleDateString('es-BO', { timeZone: 'America/La_Paz', weekday: 'short', day: '2-digit', month: 'short' })
  const hora = ahora.toLocaleTimeString('es-BO', { timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b-4 border-[#a8321b] bg-panel px-3 py-2 print:hidden">
      <button type="button" onClick={alMenu} aria-label="Abrir menú" className={`${REDONDO} lg:hidden`}><Menu aria-hidden className="size-5" /></button>
      <button type="button" onClick={alBuscar} aria-label="Buscar (Ctrl K)" className="flex min-h-10 min-w-0 grow cursor-pointer items-center justify-center gap-2 rounded-full border border-borde bg-fondo px-3 text-sm text-suave hover:border-maiz sm:max-w-md">
        <Search aria-hidden className="size-4 shrink-0" /> <span className="truncate">Buscar</span> <kbd className="rounded border border-borde px-1 text-xs max-sm:hidden">Ctrl K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-2">
        <span className="flex items-center gap-1.5 text-sm text-suave max-md:hidden"><CalendarDays aria-hidden className="size-4 text-esmalte" /> {fecha} · <time className="tabular-nums">{hora}</time></span>
        <Desplegable etiqueta={`Avisos: ${avisos.length}`} boton={<>
          <Bell aria-hidden className="size-4" />
          {avisos.length > 0 && <span aria-hidden className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brasa text-xs font-bold text-fondo">{avisos.length}</span>}
        </>}>
          {(cerrar) => avisos.length
            ? avisos.map((a) => <Link key={a.ruta} to={`/panel/${a.ruta}`} onClick={cerrar} className={FILA}>{a.texto}</Link>)
            : <p className="m-0 p-3 text-center text-sm text-suave">No hay avisos.</p>}
        </Desplegable>
        <Desplegable etiqueta="Mi cuenta" boton={<span className="font-titulo text-sm font-extrabold text-maiz">{usuario?.nombre.slice(0, 2).toUpperCase()}</span>}>
          {(cerrar) => <>
            <p className="m-0 flex flex-col items-center gap-1 p-2 text-center"><Avatar nombre={usuario?.nombre} /><b className="block">{usuario?.nombre}</b><small className="text-suave">{usuario && NOMBRE_ROL[usuario.rol]}</small></p>
            <Link to="/perfil" onClick={cerrar} className={FILA}><User aria-hidden className="size-4 text-esmalte" /> Mi perfil</Link>
            <Link to="/" onClick={cerrar} className={FILA}><Globe aria-hidden className="size-4 text-esmalte" /> Ver la web</Link>
            <button type="button" onClick={() => { cerrar(); void salir().catch(() => {}) }} className={`${FILA} cursor-pointer`}><LogOut aria-hidden className="size-4 text-brasa" /> Cerrar sesión</button>
          </>}
        </Desplegable>
      </div>
    </header>
  )
}
