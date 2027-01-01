/** Camino del pase: un andamio con doce niveles y lo que abre cada uno. */
import { Check, Lock } from 'lucide-react'
import { ESMALTES, SOMBREROS } from '../../taller/coleccion'
import { NIVEL_MAXIMO, nivelDe, XP_POR_NIVEL } from '../../taller/temporada'

export function Pase({ xp }: { xp: number }) {
  const nivel = nivelDe(xp)
  const resto = nivel === NIVEL_MAXIMO ? XP_POR_NIVEL : xp % XP_POR_NIVEL
  return (
    <section aria-label="Pase de temporada" className="ladrillo flex w-full flex-col items-center gap-4 p-5 text-center">
      <h2 className="m-0 text-2xl font-extrabold">Nivel <span className="text-maiz">{nivel}</span> de {NIVEL_MAXIMO}</h2>
      <progress value={resto} max={XP_POR_NIVEL} aria-label="Experiencia hacia el siguiente nivel" className="h-3 w-full max-w-md" />
      <p className="m-0 text-sm text-suave">{nivel === NIVEL_MAXIMO ? 'Obra terminada: tienes todo el pase.' : `${resto} de ${XP_POR_NIVEL} puntos de obra para el nivel ${nivel + 1}.`}</p>
      <ol className="m-0 flex w-full list-none gap-2 overflow-x-auto p-1 pb-3">
        {Array.from({ length: NIVEL_MAXIMO }, (_, i) => i + 1).map((n) => {
          const premio = [...ESMALTES, ...SOMBREROS].find((c) => c.nivel === n && n > 1)
          const hecho = n <= nivel
          return (
            <li key={n} style={{ animationDelay: `${n * 45}ms` }} className={`cae flex min-w-24 flex-1 flex-col items-center gap-1 rounded-lg border-b-8 p-2 ${hecho ? 'border-maiz bg-fondo' : 'border-borde bg-fondo/50'}`}>
              <span className="font-titulo text-xl font-extrabold">{n}</span>
              {hecho ? <Check aria-label="Alcanzado" className="size-4 text-esmalte" /> : <Lock aria-label="Cerrado" className="size-4 text-suave" />}
              <span className="text-xs text-suave">{premio?.nombre ?? 'Hilada'}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
