import { useRef, type ReactNode } from 'react'
import { useCapa } from '../ui/useCapa'

/** Ventana en forma de boca de horno, con foco atrapado; Escape llama a alCerrar. */
export function Dialogo({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null)
  useCapa(caja, true, alCerrar)

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
      <div className="grid min-h-full place-items-center">
        <div ref={caja} role="dialog" aria-modal="true" aria-label={titulo} className="cae w-full max-w-md overflow-hidden rounded-t-[9rem] rounded-b-2xl border-4 border-[#a8321b] bg-panel text-center shadow-[0_10px_0_#4a1c12,0_30px_60px_-20px_#000]">
          <div className="bg-[linear-gradient(#5b2a1e_2px,transparent_2px),linear-gradient(90deg,#5b2a1e_2px,transparent_2px),linear-gradient(#c65a36,#8f3320)] bg-[length:100%_16px,34px_100%,100%] px-10 pb-3 pt-9">
            <h2 className="m-0 text-2xl font-extrabold text-[#fff7ea] [text-shadow:0_2px_4px_#000] sm:text-3xl">{titulo}</h2>
          </div>
          <div className="h-1.5 bg-[linear-gradient(90deg,var(--brasa)_33%,var(--maiz)_33%_66%,var(--esmalte)_66%)]" />
          <div className="flex flex-col items-center gap-4 p-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
