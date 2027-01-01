import { LoaderCircle } from 'lucide-react'
import { claseBoton, type Tono } from '../claseBoton'

interface Props {
  enviando: boolean
  error: string
  hecho?: string
  texto: string
  tono?: Tono
}

/** Botón de envío con el mensaje de error o de éxito encima. */
export function BotonEnvio({ enviando, error, hecho, texto, tono = 'brasa' }: Props) {
  return (
    <div className="flex flex-col items-center gap-2">
      {error && <p role="alert" className="m-0 w-full rounded-xl border border-brasa bg-brasa/15 px-3 py-2 text-sm font-semibold">{error}</p>}
      {hecho && <p role="status" className="m-0 w-full rounded-xl border border-esmalte bg-esmalte/15 px-3 py-2 text-sm font-semibold">{hecho}</p>}
      <button type="submit" disabled={enviando} className={`${claseBoton(tono)} w-full`}>
        {enviando && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {enviando ? 'Un momento…' : texto}
      </button>
    </div>
  )
}
