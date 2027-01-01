/** Menús de escritorio: abren al pasar o al pulsar; Escape los cierra. */
import { ChevronDown } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { MENUS } from '../sitio/navegacion'
import { useCapa } from '../ui/useCapa'
import { Panel } from './Panel'

const CIERRE_MS = 180

export function Navegacion() {
  const [abierto, setAbierto] = useState<string | null>(null)
  const caja = useRef<HTMLElement>(null)
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  const cerrar = useCallback(() => setAbierto(null), [])
  useCapa(caja, Boolean(abierto), cerrar, { atrapar: false })
  const abrir = (id: string) => {
    clearTimeout(espera.current)
    setAbierto(id)
  }

  return (
    <nav ref={caja} aria-label="Principal" className="flex max-lg:hidden" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && cerrar()}>
      {MENUS.map((m) => (
        <div
          key={m.id}
          className="relative"
          onPointerEnter={(e) => e.pointerType === 'mouse' && abrir(m.id)}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') espera.current = setTimeout(cerrar, CIERRE_MS)
          }}
        >
          <button type="button" aria-expanded={abierto === m.id} onClick={() => abrir(m.id)} className={`flex min-h-11 cursor-pointer items-center gap-1 rounded-t-lg border-0 border-b-4 bg-transparent px-3 text-sm font-bold transition ${abierto === m.id ? 'border-maiz bg-fondo text-maiz' : 'border-transparent text-texto hover:border-brasa'}`}>
            {m.nombre}
            <ChevronDown aria-hidden className={`size-3.5 transition ${abierto === m.id ? 'rotate-180' : ''}`} />
          </button>
          {abierto === m.id && (
            <div className={`absolute top-full z-50 pt-3 ${m.id === 'modos' ? '-left-24' : 'left-1/2 -translate-x-1/2'}`}>
              <span aria-hidden className={`absolute top-1.5 z-10 size-3 rotate-45 border-l border-t border-borde bg-panel ${m.id === 'modos' ? 'left-36' : 'left-1/2 -ml-1.5'}`} />
              <Panel menu={m} alNavegar={cerrar} />
            </div>
          )}
        </div>
      ))}
    </nav>
  )
}
