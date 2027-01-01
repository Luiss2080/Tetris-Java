/** Esmaltes y sombreros: se abren con el pase y se equipan al momento. */
import { Lock } from 'lucide-react'
import { Mascota } from '../../componentes/Mascota'
import { COLORES } from '../../dibujo/colores'
import { useAjustes } from '../../estado/contexto'
import { abierto, ESMALTES, SOMBREROS } from '../../taller/coleccion'

const FICHA = 'ladrillo alzar flex w-full cursor-pointer flex-col items-center gap-2 p-4 text-center text-texto disabled:cursor-not-allowed disabled:opacity-55 aria-pressed:border-maiz aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-maiz'

export function Alacena({ nivel }: { nivel: number }) {
  const { ajustes, cambiar } = useAjustes()
  return (
    <section aria-label="Alacena" className="flex w-full flex-col items-center gap-4">
      <h2 className="letrero m-0 px-5 py-2 text-2xl font-extrabold">La alacena</h2>
      <h3 className="m-0 text-lg font-bold">Esmaltes del muro</h3>
      <ul className="m-0 grid w-full list-none grid-cols-2 gap-4 p-0 md:grid-cols-5">
        {ESMALTES.map((e) => (
          <li key={e.id} className="flex">
            <button type="button" className={FICHA} disabled={!abierto(e, nivel)} aria-pressed={ajustes.esmaltado === e.id} onClick={() => cambiar({ esmaltado: e.id })}>
              <span aria-hidden className="grid grid-cols-4 gap-1">
                {(e.colores ?? COLORES[ajustes.tema]).map((c, i) => <span key={i} className="h-4 w-6 rounded-[3px]" style={{ background: c }} />)}
              </span>
              <b className="font-titulo">{e.nombre}</b>
              <span className="text-xs text-suave">{abierto(e, nivel) ? (ajustes.esmaltado === e.id ? 'En uso' : 'Usar') : `Nivel ${e.nivel}`}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3 className="m-0 text-lg font-bold">Sombreros de Tito</h3>
      <ul className="m-0 grid w-full list-none grid-cols-2 gap-4 p-0 md:grid-cols-5">
        {SOMBREROS.map((s) => (
          <li key={s.id} className="flex">
            <button type="button" className={FICHA} disabled={!abierto(s, nivel)} aria-pressed={ajustes.sombrero === s.id} onClick={() => cambiar({ sombrero: s.id })}>
              <Mascota sombrero={s.id} animo={abierto(s, nivel) ? 'feliz' : 'dormido'} className="size-20" />
              <b className="font-titulo">{s.nombre}</b>
              <span className="flex items-center gap-1 text-xs text-suave">{abierto(s, nivel) ? (ajustes.sombrero === s.id ? 'Puesto' : 'Poner') : <><Lock aria-hidden className="size-3" /> Nivel {s.nivel}</>}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
