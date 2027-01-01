/** Resumen, páginas y filas por página. */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { TAMANOS } from '../compartido/panel'

interface Props {
  total: number
  pagina: number
  porPagina: number
  alIr: (pagina: number) => void
  alTamano: (porPagina: number) => void
}

const numeros = (actual: number, total: number): number[] =>
  Array.from({ length: total }, (_, i) => i + 1).filter((n) => n === 1 || n === total || Math.abs(n - actual) <= 1)

const BOTON = 'grid size-10 cursor-pointer place-items-center rounded-full border text-sm font-bold transition hover:border-maiz disabled:cursor-default disabled:opacity-40'

export function Paginacion({ total, pagina, porPagina, alIr, alTamano }: Props) {
  const paginas = Math.max(1, Math.ceil(total / porPagina))
  return (
    <footer className="flex flex-col items-center gap-3 border-t border-borde p-3 print:hidden">
      <nav aria-label="Páginas" className="flex flex-wrap items-center justify-center gap-1.5">
        <button type="button" aria-label="Página anterior" disabled={pagina <= 1} onClick={() => alIr(pagina - 1)} className={`${BOTON} border-borde bg-fondo text-texto`}><ChevronLeft aria-hidden className="size-4" /></button>
        {numeros(pagina, paginas).map((n, i, lista) => (
          <span key={n} className="flex items-center gap-1.5">
            {i > 0 && n - lista[i - 1] > 1 && <span aria-hidden className="text-suave">…</span>}
            <button type="button" aria-current={n === pagina ? 'page' : undefined} onClick={() => alIr(n)} className={`${BOTON} ${n === pagina ? 'border-transparent bg-maiz text-fondo' : 'border-borde bg-fondo text-texto'}`}>{n}</button>
          </span>
        ))}
        <button type="button" aria-label="Página siguiente" disabled={pagina >= paginas} onClick={() => alIr(pagina + 1)} className={`${BOTON} border-borde bg-fondo text-texto`}><ChevronRight aria-hidden className="size-4" /></button>
      </nav>
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-suave">
        <span>{total ? `Mostrando ${(pagina - 1) * porPagina + 1} a ${Math.min(pagina * porPagina, total)} de ${total}` : 'Sin registros'}</span>
        <label className="flex items-center gap-2">Filas
          <select value={porPagina} onChange={(e) => alTamano(Number(e.target.value))} className="min-h-9 rounded-lg border border-borde bg-fondo px-2 text-texto">
            {TAMANOS.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      </div>
    </footer>
  )
}
