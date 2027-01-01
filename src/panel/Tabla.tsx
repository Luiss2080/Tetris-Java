/** Tabla centrada con icono por columna; en el teléfono cada fila es una ficha. */
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Wrench } from 'lucide-react'
import type { Fila } from '../compartido/panel'
import type { Accion, Columna } from './tipos'

interface Props {
  columnas: Columna[]
  filas: Fila[]
  orden: string
  sentido: string
  alOrdenar: (columna: string) => void
  acciones: Accion[]
  alVer: (f: Fila) => void
  alActuar: (a: Accion, f: Fila) => void
}

const BOTON = 'grid size-9 cursor-pointer place-items-center rounded-lg border border-borde bg-fondo text-texto transition hover:-translate-y-0.5 hover:border-maiz'

function Acciones({ fila, acciones, alVer, alActuar }: Pick<Props, 'acciones' | 'alVer' | 'alActuar'> & { fila: Fila }) {
  return (
    <div className="flex justify-center gap-1.5 print:hidden">
      <button type="button" aria-label="Ver" title="Ver" onClick={() => alVer(fila)} className={BOTON}><Eye aria-hidden className="size-4 text-esmalte" /></button>
      {acciones.filter((a) => a.si?.(fila) ?? true).map(({ nombre, icono: Icono, ...a }) => (
        <button key={nombre} type="button" aria-label={nombre} title={nombre} onClick={() => alActuar({ nombre, icono: Icono, ...a }, fila)} className={BOTON}>
          <Icono aria-hidden className={`size-4 ${nombre === 'Borrar' ? 'text-brasa' : 'text-maiz'}`} />
        </button>
      ))}
    </div>
  )
}

export function Tabla(props: Props) {
  const { columnas, filas, orden, sentido, alOrdenar } = props
  return (
    <>
      <div className="ladrillo overflow-x-auto pt-1 max-md:hidden print:block">
        <table className="w-full border-collapse text-center text-sm">
          <thead>
            <tr className="bg-fondo">
              {columnas.map((c) => {
                const activa = c.orden === orden
                const Flecha = !activa ? ArrowUpDown : sentido === 'asc' ? ArrowUp : ArrowDown
                const titulo = <><c.icono aria-hidden className="size-4 text-esmalte" />{c.titulo}</>
                return (
                  <th key={c.clave} scope="col" aria-sort={activa ? (sentido === 'asc' ? 'ascending' : 'descending') : undefined} className="border-b border-borde p-2 font-titulo">
                    {c.orden ? (
                      <button type="button" onClick={() => alOrdenar(c.orden!)} className="mx-auto flex cursor-pointer items-center gap-1.5 border-0 bg-transparent font-bold text-texto">
                        {titulo}<Flecha aria-hidden className={`size-3 ${activa ? 'text-maiz' : 'text-suave'}`} />
                      </button>
                    ) : <span className="flex items-center justify-center gap-1.5">{titulo}</span>}
                  </th>
                )
              })}
              <th scope="col" className="border-b border-borde p-2 font-titulo print:hidden"><span className="flex items-center justify-center gap-1.5"><Wrench aria-hidden className="size-4 text-esmalte" />Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr key={`${f.id}-${i}`} style={{ animationDelay: `${i * 30}ms` }} className="cae border-b border-dashed border-borde transition even:bg-fondo/45 hover:bg-borde/60 hover:shadow-[inset_5px_0_0_var(--maiz)]">
                {columnas.map((c) => <td key={c.clave} className="p-2">{c.celda(f)}</td>)}
                <td className="p-2 print:hidden"><Acciones {...props} fila={f} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-3 md:hidden print:hidden">
        {filas.map((f, i) => (
          <li key={`${f.id}-${i}`} className="ladrillo cae flex flex-col gap-2 p-3 text-center">
            <dl className="m-0 grid grid-cols-2 gap-2 text-sm">
              {columnas.map((c, j) => (
                <div key={c.clave} className={`min-w-0 break-words ${j === 0 || c.ancha || (j === columnas.length - 1 && columnas.filter((x) => !x.ancha).length % 2 === 0) ? 'col-span-2' : ''}`}>
                  <dt className="flex items-center justify-center gap-1 text-xs text-suave"><c.icono aria-hidden className="size-3" />{c.titulo}</dt>
                  <dd className="m-0 font-semibold">{c.celda(f)}</dd>
                </div>
              ))}
            </dl>
            <Acciones {...props} fila={f} />
          </li>
        ))}
      </ul>
    </>
  )
}
