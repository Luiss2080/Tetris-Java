/** Marco común de las ventanas flotantes: foco atrapado, Escape y cierre al tocar fuera. */
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useCapa } from '../ui/useCapa'

interface Props {
  titulo: string
  subtitulo: string
  icono: ReactNode
  lado: 'izquierda' | 'derecha'
  acciones?: ReactNode
  alCerrar: () => void
  children: ReactNode
}

export function Ventana({ titulo, subtitulo, icono, lado, acciones, alCerrar, children }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  useCapa(caja, true, alCerrar)
  useEffect(() => {
    const fuera = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && alCerrar()
    document.addEventListener('pointerdown', fuera)
    return () => document.removeEventListener('pointerdown', fuera)
  }, [alCerrar])

  return (
    <div ref={caja} role="dialog" aria-modal="true" aria-label={titulo} className={`aparece fixed bottom-2 z-50 flex h-[min(36rem,calc(100dvh-1rem))] w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-3xl border border-borde bg-panel shadow-2xl sm:bottom-5 sm:w-96 ${lado === 'izquierda' ? 'left-2 sm:left-5' : 'right-2 sm:right-5'}`}>
      <div className="h-1.5 shrink-0 bg-[linear-gradient(90deg,var(--brasa)_33%,var(--maiz)_33%_66%,var(--esmalte)_66%)]" />
      <div className="flex shrink-0 items-center gap-3 border-b border-borde p-3">
        {icono}
        <div className="min-w-0 flex-1 text-left">
          <h2 className="m-0 text-lg font-extrabold leading-tight">{titulo}</h2>
          <p className="m-0 truncate text-xs font-semibold text-esmalte">{subtitulo}</p>
        </div>
        {acciones}
        <button type="button" onClick={alCerrar} aria-label={`Cerrar ${titulo}`} className="grid size-9 cursor-pointer place-items-center rounded-full border border-borde bg-fondo text-texto hover:border-maiz">
          <X aria-hidden className="size-4" />
        </button>
      </div>
      {children}
    </div>
  )
}
