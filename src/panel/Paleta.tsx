/** Buscador con Ctrl K: módulos del panel y jugadores por nombre o correo. */
import { ArrowRight, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/cliente'
import type { Lista } from '../compartido/panel'
import { useCapa } from '../ui/useCapa'
import { ENTRADA } from './CamposForm'
import { Avatar } from './Adornos'
import { usePanel } from './contexto'
import { MODULOS } from './modulos'

const normal = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const FILA = 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border border-borde bg-fondo px-3 text-left text-sm font-bold text-texto hover:border-maiz'

export function Paleta({ alCerrar }: { alCerrar: () => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const ir = useNavigate()
  const { permisos } = usePanel()
  const [texto, setTexto] = useState('')
  const [personas, setPersonas] = useState<Lista['filas']>([])
  useCapa(caja, true, alCerrar, { bloquear: true })

  const buscado = texto.trim()
  const puedeVer = permisos.includes('jugadores.ver')
  useEffect(() => {
    if (!puedeVer || buscado.length < 2) return
    let vigente = true
    const espera = setTimeout(() => {
      api<Lista>('GET', `/api/panel/listas/jugadores?q=${encodeURIComponent(buscado)}`)
        .then((r) => vigente && setPersonas(r.filas.slice(0, 5)))
        .catch(() => {})
    }, 250)
    return () => {
      vigente = false
      clearTimeout(espera)
    }
  }, [buscado, puedeVer])

  const modulos = MODULOS.filter((m) => (!m.permiso || permisos.includes(m.permiso)) && normal(`${m.nombre} ${m.texto}`).includes(normal(buscado)))
  const halladas = buscado.length < 2 ? [] : personas
  const abrir = (ruta: string) => {
    alCerrar()
    ir(ruta)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-3 pt-[10dvh]" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-label="Buscar en el panel" className="cae horno-marco flex max-h-[75dvh] w-full max-w-lg flex-col gap-2 overflow-hidden bg-panel p-3">
        <p className="pared -mx-3 -mt-3 mb-0 py-3 text-center font-titulo text-lg font-extrabold">Buscar en el taller</p>
        <label className="relative">
          <span className="sr-only">Buscar módulos o jugadores</span>
          <Search aria-hidden className="absolute left-3 top-3.5 size-4 text-esmalte" />
          <input data-foco value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Módulo, nombre o correo" className={`${ENTRADA} pl-9`}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              if (modulos[0]) abrir(`/panel/${modulos[0].id}`)
              else if (halladas[0]) abrir(`/panel/jugadores?q=${encodeURIComponent(String(halladas[0].correo))}`)
            }} />
        </label>
        <ul className="m-0 flex list-none flex-col gap-1.5 overflow-y-auto p-0">
          {modulos.map((m) => (
            <li key={m.id}><button type="button" onClick={() => abrir(`/panel/${m.id}`)} className={FILA}><span className="loseta"><m.icono aria-hidden className="size-4 text-esmalte" /></span><span className="grow">{m.nombre}</span><ArrowRight aria-hidden className="size-4 text-suave" /></button></li>
          ))}
          {halladas.map((p) => (
            <li key={String(p.id)}><button type="button" onClick={() => abrir(`/panel/jugadores?q=${encodeURIComponent(String(p.correo))}`)} className={FILA}><Avatar nombre={p.nombre} /><span className="grow">{p.nombre}<small className="block break-all font-normal text-suave">{p.correo}</small></span><ArrowRight aria-hidden className="size-4 text-suave" /></button></li>
          ))}
          {!modulos.length && !halladas.length && <li className="p-4 text-center text-sm text-suave">Nada coincide con «{buscado}».</li>}
        </ul>
      </div>
    </div>,
    document.body,
  )
}
