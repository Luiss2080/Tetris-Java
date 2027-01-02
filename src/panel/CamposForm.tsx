/** Campos de formulario y de filtros, con etiqueta centrada. */
import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import type { Campo, Valores } from './tipos'

export const ENTRADA = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-center text-base text-texto outline-none transition focus:border-maiz'

function Control({ campo, valor, alCambiar, id, primero }: { campo: Campo; valor: string; alCambiar: (v: string) => void; id: string; primero: boolean }) {
  // El primer campo recibe el foco al abrir el formulario.
  const foco = primero ? { 'data-foco': true } : {}
  const [visible, setVisible] = useState(false)
  if (campo.tipo === 'select')
    return (
      <select {...foco} id={id} value={valor} onChange={(e) => alCambiar(e.target.value)} className={ENTRADA}>
        {campo.opciones?.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
      </select>
    )
  if (campo.tipo === 'textarea') return <textarea {...foco} id={id} value={valor} rows={3} onChange={(e) => alCambiar(e.target.value)} className={`${ENTRADA} py-2`} />
  const clave = campo.tipo === 'password'
  return (
    <span className="relative block">
      <input {...foco} id={id} type={clave && visible ? 'text' : campo.tipo ?? 'text'} autoComplete={clave ? 'new-password' : 'off'} value={valor} onChange={(e) => alCambiar(e.target.value)} className={`${ENTRADA} ${clave ? 'px-11' : ''}`} />
      {clave && (
        <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Ocultar contraseña' : 'Ver contraseña'} className="absolute right-1 top-1 grid size-9 cursor-pointer place-items-center border-0 bg-transparent text-suave">
          {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      )}
    </span>
  )
}

export function CamposForm({ campos, valores, alCambiar }: { campos: Campo[]; valores: Valores; alCambiar: (v: Valores) => void }) {
  const base = useId()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {campos.map((c, i) => {
        const id = `${base}-${c.nombre}`
        const ancho = c.tipo === 'textarea' || c.tipo === 'check' || (i === campos.length - 1 && i % 2 === 0) ? 'sm:col-span-2' : ''
        if (c.tipo === 'check')
          return (
            <label key={c.nombre} className="flex min-h-11 cursor-pointer items-center justify-center gap-3 rounded-xl border border-borde bg-fondo px-3 font-semibold sm:col-span-2">
              <input type="checkbox" checked={valores[c.nombre] === true} onChange={(e) => alCambiar({ ...valores, [c.nombre]: e.target.checked })} className="size-5 accent-[var(--esmalte)]" />
              {c.etiqueta}
            </label>
          )
        return (
          <div key={c.nombre} className={`flex flex-col gap-1 text-center ${ancho}`}>
            <label htmlFor={id} className="font-titulo text-sm font-bold">{c.etiqueta}</label>
            <Control campo={c} id={id} primero={i === 0} valor={String(valores[c.nombre] ?? '')} alCambiar={(v) => alCambiar({ ...valores, [c.nombre]: v })} />
            {c.ayuda && <span className="text-xs text-suave">{c.ayuda}</span>}
          </div>
        )
      })}
    </div>
  )
}
