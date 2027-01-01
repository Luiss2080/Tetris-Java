import { useEffect, useRef, type ReactNode } from 'react'

/** Ventana con foco atrapado; Escape llama a alCerrar. */
export function Dialogo({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useRef(alCerrar)
  useEffect(() => {
    cerrar.current = alCerrar
  })

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const enfocables = () => [...caja.current!.querySelectorAll<HTMLElement>('button, a[href], input')]
    enfocables()[0]?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        cerrar.current()
      }
      if (e.key !== 'Tab') return
      const lista = enfocables()
      const i = lista.indexOf(document.activeElement as HTMLElement)
      const destino = (i + (e.shiftKey ? -1 : 1) + lista.length) % lista.length
      e.preventDefault()
      lista[destino]?.focus()
    }
    window.addEventListener('keydown', tecla)
    return () => {
      window.removeEventListener('keydown', tecla)
      previo?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-black/70 p-4">
      <div ref={caja} role="dialog" aria-modal="true" aria-label={titulo} className="aparece w-full max-w-md overflow-hidden rounded-3xl border border-borde bg-panel text-center shadow-2xl">
        <div className="h-2 bg-[linear-gradient(90deg,var(--brasa)_33%,var(--maiz)_33%_66%,var(--esmalte)_66%)]" />
        <div className="flex flex-col items-center gap-4 p-6">
          <h2 className="m-0 text-3xl font-extrabold">{titulo}</h2>
          {children}
        </div>
      </div>
    </div>
  )
}
