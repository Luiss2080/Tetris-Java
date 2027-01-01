/** Buscador, filtros avanzados en modal y chips que se quitan. */
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Boton } from '../componentes/Boton'
import { CamposForm, ENTRADA } from './CamposForm'
import { Modal } from './Modal'
import type { Campo, Valores } from './tipos'

interface Props {
  campos: Campo[]
  valores: Record<string, string>
  alCambiar: (cambios: Record<string, string>) => void
}

const legible = (campo: Campo, valor: string): string =>
  campo.opciones?.find(([v]) => v === valor)?.[1] ?? (campo.tipo === 'date' ? valor.split('-').reverse().join('/') : valor)

function Avanzados({ campos, valores, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const [borrador, setBorrador] = useState<Valores>(() => Object.fromEntries(campos.map((c) => [c.nombre, valores[c.nombre] ?? ''])))
  const activos = Object.values(borrador).filter(Boolean).length
  return (
    <Modal
      ficha={{ titulo: 'Afinar la lista', destacado: ['Filtros activos', String(activos)], datos: [['Disponibles', String(campos.length)], ['Se aplican', 'En el servidor']] }}
      titulo="Filtros avanzados" icono={SlidersHorizontal} alCerrar={alCerrar}
      alEnviar={(e) => { e.preventDefault(); alCambiar(borrador as Record<string, string>); alCerrar() }}
      pie={<><Boton onClick={() => setBorrador(Object.fromEntries(campos.map((c) => [c.nombre, ''])))}>Reiniciar</Boton><Boton tono="maiz" type="submit">Aplicar</Boton></>}
    >
      <CamposForm campos={campos} valores={borrador} alCambiar={setBorrador} />
    </Modal>
  )
}

export function Filtros(props: Props) {
  const { campos, valores, alCambiar } = props
  const [texto, setTexto] = useState(valores.q ?? '')
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLInputElement>(null)
  const activos = campos.filter((c) => valores[c.nombre])

  // Espera a que se deje de escribir antes de preguntar al servidor.
  useEffect(() => {
    if (texto === (valores.q ?? '')) return
    const espera = setTimeout(() => alCambiar({ q: texto }), 300)
    return () => clearTimeout(espera)
  }, [texto, valores.q, alCambiar])

  useEffect(() => {
    const barra = (e: KeyboardEvent) => {
      if (e.key !== '/' || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return
      e.preventDefault()
      caja.current?.focus()
    }
    window.addEventListener('keydown', barra)
    return () => window.removeEventListener('keydown', barra)
  }, [])

  return (
    <div className="flex flex-col items-center gap-2 print:hidden">
      <div className="flex w-full flex-wrap justify-center gap-2">
        <label className="relative grow sm:max-w-md">
          <span className="sr-only">Buscar en la lista</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-3.5 size-4 text-esmalte" />
          <input ref={caja} type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar (tecla /)" className={`${ENTRADA} bg-panel pl-9`} />
        </label>
        <Boton onClick={() => setAbierto(true)}>
          <SlidersHorizontal aria-hidden className="size-4" /> Filtros
          {activos.length > 0 && <span className="rounded-full bg-maiz px-2 text-xs text-fondo">{activos.length}</span>}
        </Boton>
      </div>
      {activos.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0" aria-label="Filtros activos">
          {activos.map((c) => (
            <li key={c.nombre}>
              <button type="button" onClick={() => alCambiar({ [c.nombre]: '' })} aria-label={`Quitar filtro ${c.etiqueta}`} className="flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-esmalte bg-panel px-3 text-sm text-texto">
                {c.etiqueta}: <b>{legible(c, valores[c.nombre])}</b> <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {abierto && <Avanzados {...props} alCerrar={() => setAbierto(false)} />}
    </div>
  )
}
