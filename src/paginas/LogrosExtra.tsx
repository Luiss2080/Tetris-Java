/** Logros creados desde el panel; sin servidor, la sección no aparece. */
import { Award, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/cliente'
import type { LogroExtra } from '../compartido/panel'
import type { Estadisticas } from '../persistencia/progreso'

export function LogrosExtra({ estadisticas }: { estadisticas: Estadisticas }) {
  const [logros, setLogros] = useState<LogroExtra[]>([])
  useEffect(() => {
    api<{ logros: LogroExtra[] }>('GET', '/api/logros').then((r) => setLogros(r.logros)).catch(() => {})
  }, [])
  if (!logros.length) return null

  return (
    <section className="flex w-full flex-col items-center gap-4">
      <h2 className="m-0 text-2xl font-extrabold">Sellos de <span className="text-maiz">temporada</span></h2>
      <ul className="m-0 flex w-full list-none flex-wrap justify-center gap-4 p-0">
        {logros.map((l) => {
          const valor = Math.min(estadisticas[l.metrica] ?? 0, l.meta)
          const listo = valor >= l.meta
          const Icono = listo ? Award : Lock
          return (
            <li key={l.id} className={`aparece flex w-full flex-col items-center gap-2 rounded-3xl border bg-panel p-5 text-center sm:w-72 ${listo ? 'border-maiz' : 'border-borde'}`}>
              <Icono aria-hidden className={`size-9 ${listo ? 'text-maiz' : 'text-suave'}`} />
              <h3 className="m-0 text-xl font-extrabold">{l.nombre}</h3>
              <p className="m-0 grow text-suave">{l.detalle}</p>
              <progress value={valor} max={l.meta} aria-label={`Avance de ${l.nombre}`} className="h-2 w-full" />
              <span className="text-sm tabular-nums">{valor} de {l.meta}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
