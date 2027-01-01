/** Miniaturas, avatar y pastillas de las tablas del panel. */
import type { LucideIcon } from 'lucide-react'
import { texto } from './formato'

const FORMAS: Record<string, [number, number][]> = {
  maraton: [[0, 2], [1, 2], [1, 1], [2, 1]],
  sprint: [[0, 1], [1, 1], [2, 1], [3, 1]],
  ultra: [[1, 1], [2, 1], [1, 2], [2, 2]],
  duelo: [[0, 1], [1, 1], [2, 1], [1, 2]],
  reto: [[2, 0], [2, 1], [2, 2], [1, 2]],
}
const TONO: Record<string, string> = { maraton: 'var(--brasa)', sprint: 'var(--maiz)', ultra: 'var(--esmalte)', duelo: 'var(--maiz)', reto: 'var(--brasa)' }

/** Forma de ladrillo que identifica cada modo. */
export function MiniModo({ modo }: { modo: unknown }) {
  const id = texto(modo)
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0 rounded-md border border-borde bg-fondo p-0.5" aria-hidden>
      {(FORMAS[id] ?? FORMAS.ultra).map(([x, y]) => <rect key={`${x}-${y}`} x={x * 8} y={y * 8 + 2} width="7" height="7" rx="1.5" fill={TONO[id] ?? 'var(--esmalte)'} />)}
    </svg>
  )
}

export function Avatar({ nombre }: { nombre: unknown }) {
  const n = texto(nombre).trim()
  const iniciales = n.split(/\s+/).filter((p) => p.length > 2 || p === n).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?'
  const tono = ['var(--brasa)', 'var(--maiz)', 'var(--esmalte)'][[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % 3]
  return <span aria-hidden className="arco grid h-10 w-9 shrink-0 place-items-center pt-1 font-titulo text-sm font-extrabold text-fondo" style={{ background: tono }}>{iniciales}</span>
}

export function Persona({ nombre, nota }: { nombre: unknown; nota?: string }) {
  return (
    <span className="flex items-center justify-center gap-2 text-left">
      <Avatar nombre={nombre} />
      <span><b className="block">{texto(nombre)}</b>{nota && <small className="text-suave">{nota}</small>}</span>
    </span>
  )
}

export function Pastilla({ bien, icono: Icono, children }: { bien: boolean; icono: LucideIcon; children: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border-b-4 bg-fondo px-2 py-0.5 text-xs font-bold ${bien ? 'border-esmalte' : 'border-brasa'}`}>
      <Icono aria-hidden className={`size-3 ${bien ? 'text-esmalte' : 'text-brasa'}`} /> {children}
    </span>
  )
}

/** Muro en miniatura: cuántas hiladas levantó frente a las 40 de un sprint. */
export function Hiladas({ lineas, texto: valor }: { lineas: unknown; texto: string }) {
  const llenas = Math.min(5, Math.ceil(Number(lineas ?? 0) / 8))
  return (
    <span className="inline-flex flex-col items-center gap-0.5">
      <span className="tabular-nums">{valor}</span>
      <span aria-hidden className="flex gap-0.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 w-2.5 rounded-[2px] ${i < llenas ? 'bg-maiz' : 'bg-borde'}`} />)}</span>
    </span>
  )
}
