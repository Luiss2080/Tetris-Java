/** Un aviso a la vez, arriba, sin tapar controles; se va solo y se puede cerrar. */
import { Check, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ContextoAvisos, type Avisar } from './contexto'

interface Aviso {
  id: number
  texto: string
  deshacer?: () => void
}

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const avisar = useCallback<Avisar>((texto, deshacer) => setAviso({ id: Date.now(), texto, deshacer }), [])

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(null), aviso.deshacer ? 8000 : 3500)
    return () => clearTimeout(espera)
  }, [aviso])

  return (
    <ContextoAvisos.Provider value={avisar}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-3 top-3 z-[60] flex justify-center">
        {aviso && (
          <div key={aviso.id} className="aparece pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl border-2 border-esmalte bg-panel py-1.5 pl-3 pr-1.5 text-sm font-bold shadow-2xl">
            <Check aria-hidden className="size-4 shrink-0 text-esmalte" />
            <span>{aviso.texto}</span>
            {aviso.deshacer && (
              <button type="button" onClick={() => { aviso.deshacer!(); setAviso(null) }} className="flex min-h-9 cursor-pointer items-center gap-1 rounded-full border-0 bg-maiz px-3 font-bold text-fondo">
                <Undo2 aria-hidden className="size-4" /> Deshacer
              </button>
            )}
            <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar aviso" className="grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-suave">
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </div>
    </ContextoAvisos.Provider>
  )
}
