/** Sección con fondo propio y encabezado centrado. */
import type { ReactNode } from 'react'
import { useEnVista } from '../../ui/useEnVista'

export type Fondo = 'ladrillos' | 'brasas' | 'azulejo' | 'plano' | 'ondas'

interface Props {
  id?: string
  fondo: Fondo
  etiqueta: string
  titulo: string
  resalte: string
  texto: string
  children: ReactNode
}

export function Seccion({ id, fondo, etiqueta, titulo, resalte, texto, children }: Props) {
  const { ref, visto } = useEnVista<HTMLElement>()
  return (
    <section id={id} ref={ref} className={`fondo-${fondo} scroll-mt-20 border-t border-borde px-4 py-14`}>
      <div className={`mx-auto flex max-w-5xl flex-col items-center gap-8 ${visto ? 'aparece' : 'opacity-0'}`}>
        <header className="flex max-w-2xl flex-col items-center gap-2 text-center">
          <span className="rounded-full border border-borde bg-panel px-3 py-1 text-sm font-bold text-esmalte">{etiqueta}</span>
          <h2 className="m-0 text-3xl font-extrabold sm:text-4xl">
            {titulo} <span className="text-maiz">{resalte}</span>
          </h2>
          <p className="m-0 text-suave">{texto}</p>
        </header>
        {children}
      </div>
    </section>
  )
}
