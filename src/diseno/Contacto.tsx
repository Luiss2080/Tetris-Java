/** Columna de contacto del pie; solo si hay algún dato configurado. */
import { Check, Copy, Mail, Phone } from 'lucide-react'
import { useState } from 'react'
import { useContacto } from '../sitio/contacto'

const FILA = 'flex items-center justify-center gap-2 text-sm text-texto no-underline hover:text-maiz'

export function Contacto() {
  const [copiado, setCopiado] = useState(false)
  const { whatsapp, correo } = useContacto()
  if (!whatsapp && !correo) return null

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(correo!)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      // Sin permiso para copiar: el correo queda a la vista.
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <h3 className="m-0 text-base font-extrabold">Hablemos</h3>
      {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={FILA}><Phone aria-hidden className="size-4 text-esmalte" /> +{whatsapp}</a>}
      {correo && (
        <span className="flex items-center gap-1">
          <a href={`mailto:${correo}`} className={`${FILA} break-all`}><Mail aria-hidden className="size-4 text-esmalte" /> {correo}</a>
          <button type="button" onClick={copiar} aria-label="Copiar el correo" className="grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-suave hover:text-maiz">
            {copiado ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          </button>
          <span role="status" className="sr-only">{copiado ? 'Correo copiado' : ''}</span>
        </span>
      )}
    </div>
  )
}
