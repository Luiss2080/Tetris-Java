/** Armazón del panel: exige sesión y permisos, y arma menú, cabecera y módulos. */
import { Lock } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Cargando } from '../arte/Cargando'
import { MuroRoto } from '../arte/MuroRoto'
import { api, mensajeDe } from '../api/cliente'
import { claseBoton } from '../componentes/claseBoton'
import type { Resumen } from '../compartido/panel'
import { useCuenta } from '../cuenta/contexto'
import { useCapa } from '../ui/useCapa'
import { Ajustes } from './Ajustes'
import { Barra } from './Barra'
import { ContextoPanel } from './contexto'
import { InicioPanel } from './Inicio'
import { MODULOS } from './modulos'
import { auditoria } from './modulos/auditoria'
import { clasificaciones } from './modulos/clasificaciones'
import { jugadores } from './modulos/jugadores'
import { logros } from './modulos/logros'
import { marcas } from './modulos/marcas'
import { obras } from './modulos/obras'
import { reto } from './modulos/reto'
import { ModuloLista } from './ModuloLista'
import { Paleta } from './Paleta'
import { Roles } from './Roles'
import { Tope } from './Tope'

const LISTAS = { jugadores, marcas, clasificaciones, reto, logros, obras, auditoria }
const PLEGADA = 'hornada:panel-plegado'

function MenuMovil({ alCerrar }: { alCerrar: () => void }) {
  const caja = useRef<HTMLDivElement>(null)
  useCapa(caja, true, alCerrar, { bloquear: true })
  return (
    <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-label="Menú del panel" className="h-full w-72 max-w-[85vw] bg-panel">
        <Barra plegada={false} alNavegar={alCerrar} />
      </div>
    </div>
  )
}

export default function Panel() {
  const { usuario } = useCuenta()
  const { pathname } = useLocation()
  const [carga, setCarga] = useState<{ datos?: Resumen; error?: string }>({})
  const [version, setVersion] = useState(0)
  const [plegada, setPlegada] = useState(() => localStorage.getItem(PLEGADA) === '1')
  const [menu, setMenu] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const id = usuario?.id

  useEffect(() => {
    if (!id) return
    api<Resumen>('GET', '/api/panel/resumen')
      .then((datos) => setCarga({ datos }))
      .catch((e) => setCarga({ error: mensajeDe(e) }))
  }, [id, version, pathname])

  useEffect(() => {
    const atajo = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      setBuscando(true)
    }
    window.addEventListener('keydown', atajo)
    return () => window.removeEventListener('keydown', atajo)
  }, [])

  const refrescar = useCallback(() => setVersion((v) => v + 1), [])
  const cerrarMenu = useCallback(() => setMenu(false), [])
  const cerrarBusqueda = useCallback(() => setBuscando(false), [])
  const plegar = () => setPlegada((p) => {
    localStorage.setItem(PLEGADA, p ? '0' : '1')
    return !p
  })

  if (usuario === null) return <Navigate to="/ingresar" replace />
  const { datos, error } = carga
  if (error)
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="ladrillo flex flex-col items-center gap-3 p-8 text-center">
          <MuroRoto className="w-44" />
          <Lock aria-hidden className="size-10 text-maiz" />
          <h1 className="m-0 text-2xl font-extrabold">Panel cerrado</h1>
          <p className="m-0">{error}</p>
          <Link to="/" className={`${claseBoton('brasa')} no-underline`}>Volver al juego</Link>
        </div>
      </main>
    )
  if (!datos) return <Cargando className="min-h-dvh" />

  return (
    <ContextoPanel.Provider value={{ ...datos, refrescar }}>
      <div className={`min-h-dvh lg:grid ${plegada ? 'lg:grid-cols-[5rem_1fr]' : 'lg:grid-cols-[16rem_1fr]'} print:block`}>
        <aside className="sticky top-0 h-dvh border-r border-borde bg-panel max-lg:hidden print:hidden">
          <Barra plegada={plegada} alPlegar={plegar} />
        </aside>
        <div className="min-w-0">
          <Tope alMenu={() => setMenu(true)} alBuscar={() => setBuscando(true)} />
          <main className="mx-auto max-w-7xl p-3 sm:p-5">
            <Routes>
              <Route index element={<InicioPanel />} />
              {MODULOS.filter((m) => !m.permiso || datos.permisos.includes(m.permiso)).map((m) => (
                <Route key={m.id} path={m.id} element={
                  m.id === 'roles' ? <Roles modulo={m} /> : m.id === 'ajustes' ? <Ajustes modulo={m} />
                    : <ModuloLista key={m.id} modulo={m} def={LISTAS[m.id as keyof typeof LISTAS]} />
                } />
              ))}
              <Route path="*" element={<Navigate to="/panel" replace />} />
            </Routes>
          </main>
        </div>
      </div>
      {menu && <MenuMovil alCerrar={cerrarMenu} />}
      {buscando && <Paleta alCerrar={cerrarBusqueda} />}
    </ContextoPanel.Provider>
  )
}
