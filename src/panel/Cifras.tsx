/** Tarjetas de cifras del módulo. */
import type { LucideIcon } from 'lucide-react'
import { Activity, Flame, Layers, Sparkles } from 'lucide-react'
import type { Lista } from '../compartido/panel'

const ADORNOS: [LucideIcon, string][] = [[Activity, 'text-brasa'], [Layers, 'text-esmalte'], [Flame, 'text-maiz'], [Sparkles, 'text-esmalte']]

export function Cifras({ cifras }: { cifras: Lista['cifras'] }) {
  return (
    <ul aria-label="Indicadores" className="m-0 grid list-none grid-cols-2 gap-3 p-0 xl:grid-cols-4">
      {cifras.map((c, i) => {
        const [Icono, color] = ADORNOS[i % ADORNOS.length]
        return (
          <li key={c.nombre} style={{ animationDelay: `${i * 60}ms` }} className="aparece flex flex-col items-center gap-1 rounded-2xl border border-borde bg-panel p-3 text-center transition hover:-translate-y-1 hover:border-maiz">
            <Icono aria-hidden className={`size-6 ${color}`} />
            <span className="font-titulo text-sm font-bold">{c.nombre}</span>
            <span className="font-titulo text-3xl font-extrabold tabular-nums text-maiz">{c.valor}</span>
            <span className="text-xs text-suave">{c.nota}</span>
          </li>
        )
      })}
    </ul>
  )
}
