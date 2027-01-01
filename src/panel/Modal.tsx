/** Modal de dos columnas: panel de color con datos reales y, al lado, el contenido. */
import { X, type LucideIcon } from 'lucide-react'
import { useId, useRef, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useCapa } from '../ui/useCapa'
import type { Ficha } from './tipos'

interface Props {
  ficha: Ficha
  titulo: string
  icono: LucideIcon
  alCerrar: () => void
  pie: ReactNode
  children: ReactNode
  alEnviar?: (e: FormEvent) => void
  peligro?: boolean
}

export function Modal({ ficha, titulo, icono: Icono, alCerrar, pie, children, alEnviar, peligro = false }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  const id = useId()
  useCapa(caja, true, alCerrar, { bloquear: true })
  const Cuerpo = alEnviar ? 'form' : 'div'

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-labelledby={id} className="cae grid max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border-4 border-[#a8321b] bg-panel shadow-[0_10px_0_#4a1c12,0_30px_60px_-20px_#000] md:grid-cols-[2fr_3fr] md:overflow-hidden">
        <aside className={`flex flex-col items-center justify-center gap-2 p-3 text-center md:gap-4 md:p-5 text-white md:overflow-y-auto ${peligro ? 'bg-[linear-gradient(160deg,#a8321b,#4a1230)]' : 'bg-[linear-gradient(160deg,#a8321b,#5b2a6e_55%,#0b5f57)]'}`}>
          <span className="arco grid h-24 w-20 shrink-0 place-items-center border-4 border-[#f5b83d] bg-black/35 pt-3 max-md:hidden"><Icono aria-hidden className="size-8" /></span>
          <p className="m-0 break-words font-titulo text-xl font-extrabold">{ficha.titulo}</p>
          <p className="m-0 w-full rounded-2xl bg-black/25 p-2 md:p-3">
            <span className="block text-xs font-bold uppercase tracking-widest text-white/80">{ficha.destacado[0]}</span>
            <span className="block break-words font-titulo text-2xl font-extrabold md:text-3xl">{ficha.destacado[1]}</span>
          </p>
          <dl className="m-0 grid w-full grid-cols-2 gap-2">
            {ficha.datos.map(([n, v]) => (
              <div key={n} className="rounded-xl bg-white/10 p-2">
                <dt className="text-[11px] font-bold uppercase text-white/80">{n}</dt>
                <dd className="m-0 break-words text-sm font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <Cuerpo className="flex min-h-0 flex-col md:max-h-[calc(100dvh-1.5rem)]" {...(alEnviar ? { onSubmit: alEnviar, noValidate: true } : {})}>
          <header className="flex items-center gap-3 border-b border-borde px-5 py-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-borde bg-fondo text-maiz"><Icono aria-hidden className="size-5" /></span>
            <h2 id={id} className="m-0 grow text-xl font-extrabold">{titulo}</h2>
            <button type="button" onClick={alCerrar} aria-label="Cerrar" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-borde bg-fondo text-suave hover:text-texto"><X aria-hidden className="size-4" /></button>
          </header>
          <div className="flex min-h-56 flex-1 flex-col justify-center gap-3 overflow-y-auto p-5">{children}</div>
          <footer className="flex flex-wrap justify-center gap-3 border-t border-borde bg-panel px-5 py-3 max-md:sticky max-md:bottom-0">{pie}</footer>
        </Cuerpo>
      </div>
    </div>,
    document.body,
  )
}
