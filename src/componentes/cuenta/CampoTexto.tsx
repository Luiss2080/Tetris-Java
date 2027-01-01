/** Campo centrado con icono; las contraseñas se pueden ver. */
import { Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { useId, useState, type InputHTMLAttributes } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  etiqueta: string
  icono: LucideIcon
  valor: string
  alCambiar: (v: string) => void
  ayuda?: string
}

export function CampoTexto({ etiqueta, icono: Icono, valor, alCambiar, ayuda, type = 'text', ...resto }: Props) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const clave = type === 'password'
  return (
    <div className="flex flex-col gap-1 text-center">
      <label htmlFor={id} className="font-titulo text-sm font-bold">{etiqueta}</label>
      <div className="relative">
        <Icono aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-esmalte" />
        <input
          id={id}
          type={clave && visible ? 'text' : type}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          aria-describedby={ayuda ? `${id}-ayuda` : undefined}
          className="min-h-12 w-full rounded-xl border border-borde bg-fondo px-11 text-center text-base text-texto outline-none transition focus:border-maiz"
          {...resto}
        />
        {clave && (
          <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Ocultar contraseña' : 'Ver contraseña'} aria-pressed={visible} className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center border-0 bg-transparent text-suave hover:text-texto">
            {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
          </button>
        )}
      </div>
      {ayuda && <span id={`${id}-ayuda`} className="text-xs text-suave">{ayuda}</span>}
    </div>
  )
}
