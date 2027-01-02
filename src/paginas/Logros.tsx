import { Award, Lock } from 'lucide-react'
import { useState } from 'react'
import { Segmentos } from '../componentes/Campos'
import { useAjustes } from '../estado/contexto'
import { CATEGORIAS_LOGRO, conseguidos, leerEstadisticas, LOGROS } from '../persistencia/progreso'
import { Rango } from './obra/Rango'
import { Encabezado } from './Encabezado'
import { LogrosExtra } from './LogrosExtra'

export function Logros() {
  const { almacen } = useAjustes()
  const e = leerEstadisticas(almacen)
  const listos = conseguidos(e)
  const [categoria, setCategoria] = useState<string>('Todas')
  const visibles = LOGROS.filter((l) => categoria === 'Todas' || l.categoria === categoria)
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-8">
      <Encabezado etiqueta={`${listos.length} de ${LOGROS.length} conseguidos`} titulo="Sellos del" resalte="albañil" texto="Cada sello se gana jugando. Las partidas con piloto automático no cuentan." />
      <Rango estadisticas={e} />
      <Segmentos etiqueta="Categoría de sellos" valor={categoria} alElegir={setCategoria} opciones={['Todas', ...CATEGORIAS_LOGRO].map((c) => [c, c] as [string, string])} />
      <ul className="m-0 grid w-full list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((l, i) => {
          const [valor, meta] = l.avance(e)
          const listo = listos.includes(l.id)
          const Icono = listo ? Award : Lock
          return (
            <li key={l.id} style={{ animationDelay: `${i * 50}ms` }} className={`ladrillo alzar cae flex flex-col items-center gap-2 p-5 text-center ${listo ? '!border-maiz' : ''}`}>
              <span className={`grid size-16 place-items-center rounded-full border-4 border-double ${listo ? '-rotate-6 border-maiz bg-fondo text-maiz' : 'border-borde text-suave'}`}><Icono aria-hidden className="size-7" /></span>
              <h2 className="m-0 text-xl font-extrabold">{l.nombre}</h2>
              <p className="m-0 grow text-suave">{l.detalle}</p>
              <progress value={valor} max={meta} aria-label={`Avance de ${l.nombre}`} className="h-2 w-full accent-[var(--esmalte)]" />
              <span className="text-sm tabular-nums">{valor} de {meta}</span>
            </li>
          )
        })}
      </ul>
      <LogrosExtra estadisticas={e} />
    </div>
  )
}
