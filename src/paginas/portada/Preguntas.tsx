/** Preguntas frecuentes en acordeón. */
import { Plus } from 'lucide-react'
import { PREGUNTAS } from '../../sitio/preguntas'
import { Seccion } from './Seccion'

export function Preguntas() {
  return (
    <Seccion id="preguntas" fondo="azulejo" etiqueta="Antes de empezar" titulo="Preguntas" resalte="frecuentes" texto="Respuestas cortas sobre lo que Hornada hace y lo que todavía no.">
      <div className="grid w-full items-start gap-3 md:grid-cols-2">
        {PREGUNTAS.map((p, i) => (
          <details key={p.id} open={i === 0} className="group rounded-2xl border border-borde bg-panel p-4 text-center open:border-maiz last:md:col-span-2">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-titulo font-extrabold">
              <span className="grow">{p.pregunta}</span>
              <Plus aria-hidden className="size-4 shrink-0 text-maiz transition group-open:rotate-45" />
            </summary>
            <p className="aparece m-0 mt-2 text-suave">{p.respuesta}</p>
          </details>
        ))}
      </div>
    </Seccion>
  )
}
