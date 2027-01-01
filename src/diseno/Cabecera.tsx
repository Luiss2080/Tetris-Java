/** Cabecera completa; durante la partida se reduce a la barra. */
import { ArrowRight, Menu, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Buscador } from './Buscador'
import { Franja } from './Franja'
import { MenuMovil } from './MenuMovil'
import { MiHorno } from './MiHorno'
import { Navegacion } from './Navegacion'
import { useDesplazado } from './useDesplazado'

const REDONDO = 'boton-obra grid size-10 cursor-pointer place-items-center rounded-t-full rounded-b-lg border border-borde bg-panel text-texto hover:border-maiz'

export function Cabecera({ enJuego }: { enJuego: boolean }) {
  const bajado = useDesplazado()
  const [menu, setMenu] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const cerrarMenu = useCallback(() => setMenu(false), [])
  const cerrarBusqueda = useCallback(() => setBuscando(false), [])

  useEffect(() => {
    if (enJuego) return
    const atajo = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      setBuscando(true)
    }
    window.addEventListener('keydown', atajo)
    return () => window.removeEventListener('keydown', atajo)
  }, [enJuego])

  return (
    <header className={`z-30 ${enJuego ? '' : 'sticky top-0'}`}>
      {!enJuego && <Franja encogida={bajado} />}
      <div className={`border-b border-borde bg-panel/90 backdrop-blur-md transition-shadow ${bajado && !enJuego ? 'shadow-xl' : ''}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5">
          <Link to="/" className="flex items-center gap-2 font-titulo text-xl font-extrabold text-texto no-underline">
            <span className="arco pared grid h-11 w-10 place-items-center pt-1"><img src="/favicon.svg" alt="" className="size-7" /></span> Hornada
          </Link>
          <Navegacion />
          <div className="flex items-center gap-2">
            {!enJuego && (
              <>
                <button type="button" onClick={() => setBuscando(true)} aria-label="Buscar (Ctrl K)" className={`${REDONDO} xl:flex xl:w-auto xl:gap-2 xl:px-3`}>
                  <Search aria-hidden className="size-4" />
                  <kbd className="text-xs text-suave max-xl:hidden">Ctrl K</kbd>
                </button>
                <MiHorno />
                <Link to="/jugar/maraton" className="flex min-h-10 items-center gap-1.5 boton-obra rounded-lg bg-maiz px-4 font-titulo font-extrabold text-fondo no-underline transition hover:brightness-110 max-sm:hidden">
                  Jugar <ArrowRight aria-hidden className="size-4" />
                </Link>
              </>
            )}
            <button type="button" onClick={() => setMenu(true)} aria-label="Abrir menú" aria-expanded={menu} className={`${REDONDO} lg:hidden`}>
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </div>
      {!enJuego && <div aria-hidden className="cornisa" />}
      {menu && <MenuMovil alCerrar={cerrarMenu} />}
      {buscando && <Buscador alCerrar={cerrarBusqueda} />}
    </header>
  )
}
