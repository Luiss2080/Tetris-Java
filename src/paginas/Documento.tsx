/** Página informativa a partir de su texto. */
import type { Documento as Datos } from '../sitio/textos'
import { Encabezado } from './Encabezado'

export function Documento({ datos }: { datos: Datos }) {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-4xl flex-col items-center gap-6 px-4 py-8">
      <Encabezado etiqueta={datos.etiqueta} titulo={datos.titulo} resalte={datos.resalte} texto={datos.resumen} />
      <ol className="m-0 grid w-full list-none gap-3 p-0 sm:grid-cols-2">
        {datos.bloques.map((b, i) => (
          <li key={b.titulo} style={{ animationDelay: `${i * 70}ms` }} className="aparece flex flex-col items-center gap-2 rounded-3xl border border-borde bg-panel p-5 text-center sm:last:odd:col-span-2">
            <span className="grid size-9 place-items-center rounded-xl bg-fondo font-titulo font-extrabold text-maiz">{i + 1}</span>
            <h2 className="m-0 text-xl font-extrabold">{b.titulo}</h2>
            <p className="m-0 text-suave">{b.texto}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
