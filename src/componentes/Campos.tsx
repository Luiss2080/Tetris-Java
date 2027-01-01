/** Controles de formulario de la pantalla de opciones. */
import type { ReactNode } from 'react'

export function Campo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-titulo font-bold">{titulo}</span>
      {children}
      {ayuda && <span className="text-sm text-suave">{ayuda}</span>}
    </div>
  )
}

interface SegmentosProps<T> {
  etiqueta: string
  opciones: [T, string][]
  valor: T
  alElegir: (v: T) => void
}

export function Segmentos<T extends string | number>({ etiqueta, opciones, valor, alElegir }: SegmentosProps<T>) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex flex-wrap justify-center gap-2">
      {opciones.map(([v, nombre]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === valor}
          onClick={() => alElegir(v)}
          className={`min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition ${v === valor ? 'border-transparent bg-maiz text-fondo' : 'border-borde bg-panel hover:border-maiz'}`}
        >
          {nombre}
        </button>
      ))}
    </div>
  )
}

export function Interruptor({ titulo, activo, alCambiar }: { titulo: string; activo: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={activo} onClick={() => alCambiar(!activo)} className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left">
      <span className="font-semibold">{titulo}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${activo ? 'bg-esmalte' : 'bg-borde'}`}>
        <span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${activo ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  )
}

interface DeslizadorProps {
  titulo: string
  valor: number
  min: number
  max: number
  paso: number
  formato: (v: number) => string
  alCambiar: (v: number) => void
}

export function Deslizador({ titulo, valor, min, max, paso, formato, alCambiar }: DeslizadorProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between font-semibold">
        {titulo}
        <span className="text-maiz tabular-nums">{formato(valor)}</span>
      </span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => alCambiar(Number(e.target.value))} className="h-8 w-full accent-[var(--maiz)]" />
    </label>
  )
}
