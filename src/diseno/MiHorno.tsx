/** Menú de cuenta: cifras, accesos e ingreso o salida. */
import { Award, LayoutDashboard, ListOrdered, LogIn, LogOut, Settings, Trophy, User, UserPlus } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { numero } from '../componentes/formato'
import { useCuenta } from '../cuenta/contexto'
import { useAjustes } from '../estado/contexto'
import { conseguidos, leerEstadisticas, LOGROS } from '../persistencia/progreso'
import { useCapa } from '../ui/useCapa'

const ACCESOS = [['/records', 'Mis récords', Trophy], ['/logros', 'Mis logros', Award], ['/clasificacion', 'Clasificación', ListOrdered], ['/opciones', 'Mis ajustes', Settings]] as const

export function MiHorno() {
  const { almacen } = useAjustes()
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useCapa(caja, abierto, cerrar, { atrapar: false })
  const e = leerEstadisticas(almacen)
  const { usuario, salir } = useCuenta()
  const FILA = 'flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold text-texto no-underline hover:bg-borde'

  return (
    <div ref={caja} className="relative" onBlur={(ev) => !ev.currentTarget.contains(ev.relatedTarget) && cerrar()}>
      <button type="button" aria-expanded={abierto} aria-label="Mi horno" onClick={() => setAbierto((a) => !a)} className="grid size-10 cursor-pointer place-items-center rounded-full border border-borde bg-panel text-texto hover:border-maiz">
        <User aria-hidden className="size-4" />
      </button>
      {abierto && (
        <div className="aparece absolute right-0 top-[calc(100%+0.75rem)] z-50 flex w-72 flex-col gap-2 rounded-3xl border border-borde bg-panel p-3 text-center shadow-2xl">
          <b className="font-titulo text-lg">{usuario ? usuario.nombre : 'Mi horno'}</b>
          <dl className="m-0 grid grid-cols-3 gap-1">
            {[['Partidas', numero(e.partidas)], ['Líneas', numero(e.lineas)], ['Logros', `${conseguidos(e).length}/${LOGROS.length}`]].map(([n, v]) => (
              <div key={n} className="flex flex-col-reverse rounded-xl bg-fondo p-2">
                <dt className="text-xs text-suave">{n}</dt>
                <dd className="m-0 font-titulo text-xl font-extrabold text-maiz">{v}</dd>
              </div>
            ))}
          </dl>
          {ACCESOS.map(([ruta, nombre, Icono]) => (
            <Link key={ruta} to={ruta} onClick={cerrar} className={FILA}>
              <Icono aria-hidden className="size-4 text-esmalte" /> {nombre}
            </Link>
          ))}
          {usuario ? (
            <>
              {usuario.rol !== 'jugador' && <Link to="/panel" onClick={cerrar} className={FILA}><LayoutDashboard aria-hidden className="size-4 text-maiz" /> Panel de gestión</Link>}
              <Link to="/perfil" onClick={cerrar} className={FILA}><User aria-hidden className="size-4 text-esmalte" /> Mi perfil</Link>
              <button type="button" onClick={() => { cerrar(); void salir().catch(() => {}) }} className={`${FILA} cursor-pointer border-0 bg-transparent`}>
                <LogOut aria-hidden className="size-4 text-brasa" /> Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/ingresar" onClick={cerrar} className={FILA}><LogIn aria-hidden className="size-4 text-maiz" /> Ingresar</Link>
              <Link to="/registro" onClick={cerrar} className={FILA}><UserPlus aria-hidden className="size-4 text-maiz" /> Crear cuenta</Link>
              <p className="m-0 text-xs text-suave">Sin cuenta, estos datos no salen de tu navegador.</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
