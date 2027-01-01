/** Ventana de búsqueda (Ctrl K) con flechas e Intro. */
import { Search } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Mascota } from '../componentes/Mascota'
import { buscar } from '../sitio/buscar'
import { MENUS } from '../sitio/navegacion'
import { useCapa } from '../ui/useCapa'

const ICONOS = new Map(MENUS.flatMap((m) => m.enlaces.map((e) => [e.ruta, e.icono] as const)))

export function Buscador({ alCerrar }: { alCerrar: () => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const ir = useNavigate()
  const [consulta, setConsulta] = useState('')
  const [indice, setIndice] = useState(0)
  useCapa(caja, true, alCerrar, { bloquear: true })
  const resultados = buscar(consulta)

  const abrir = (ruta: string) => {
    alCerrar()
    void ir(ruta)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-3 pt-[10dvh]" onPointerDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-label="Buscar en Hornada" className="cae horno-marco w-full max-w-xl overflow-hidden bg-panel">
        <div className="pared flex items-center justify-center gap-2 py-2"><Mascota animo={resultados.length ? 'feliz' : 'preocupado'} className="size-12" /><b className="font-titulo text-lg">¿Qué ladrillo buscas?</b></div>
        <div aria-hidden className="cornisa" />
        <label className="flex items-center gap-3 border-b border-borde px-4 focus-within:border-maiz">
          <Search aria-hidden className="size-5 text-maiz" />
          <input
            data-foco
            value={consulta}
            placeholder="Busca un modo, una página o una duda"
            aria-label="Buscar"
            className="min-h-14 min-w-0 flex-1 border-0 bg-transparent text-base text-texto focus-visible:outline-none!"
            onChange={(e) => {
              setConsulta(e.target.value)
              setIndice(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && resultados[indice]) abrir(resultados[indice].ruta)
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
              e.preventDefault()
              setIndice((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + resultados.length) % (resultados.length || 1))
            }}
          />
          <kbd className="rounded border border-borde px-2 text-xs text-suave">Esc</kbd>
        </label>
        <ul className="m-0 max-h-[55dvh] list-none overflow-y-auto p-2">
          {resultados.map((r, i) => (
            <li key={r.titulo}>
              <button type="button" onClick={() => abrir(r.ruta)} onPointerEnter={() => setIndice(i)} className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-3 py-2 text-left text-texto ${i === indice ? 'bg-borde' : 'bg-transparent'}`}>
                <span className="loseta">{(() => { const Icono = ICONOS.get(r.ruta) ?? Search; return <Icono aria-hidden className="size-4 text-maiz" /> })()}</span>
                <span className="min-w-0">
                <b className="block className="text-sm">{r.titulo}</b>
                <span className="line-clamp-1 text-xs text-suave">{r.detalle}</span>
                </span>
              </button>
            </li>
          ))}
          {!resultados.length && <li className="p-6 text-center text-suave">Nada con ese nombre. Prueba con «modos», «piloto» o «récords».</li>}
        </ul>
      </div>
    </div>,
    document.body,
  )
}
