/** Tarjeta de rango: experiencia permanente y cuánto falta para el siguiente. */
import { HardHat } from 'lucide-react'
import type { Estadisticas } from '../../persistencia/progreso'
import { rangoDe } from '../../taller/rango'

export function Rango({ estadisticas }: { estadisticas: Estadisticas }) {
  const r = rangoDe(estadisticas)
  return (
    <section aria-label="Tu rango" className="ladrillo aparece flex w-full max-w-xl flex-col items-center gap-2 p-5 text-center">
      <HardHat aria-hidden className="size-10 text-maiz" />
      <h2 className="m-0 text-2xl font-extrabold">{r.nombre}</h2>
      <progress value={r.hasta ? r.xp - r.desde : 1} max={r.hasta ? r.hasta - r.desde : 1} aria-label="Avance al siguiente rango" className="h-3 w-full" />
      <p className="m-0 text-sm text-suave">
        Rango {r.indice + 1} · {r.xp.toLocaleString('es-BO')} de experiencia
        {r.hasta ? ` · faltan ${(r.hasta - r.xp).toLocaleString('es-BO')} para subir` : ' · el más alto'} · {estadisticas.estrellas} estrellas
      </p>
    </section>
  )
}
