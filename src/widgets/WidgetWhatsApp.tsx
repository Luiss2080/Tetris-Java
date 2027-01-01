/** WhatsApp a la derecha, con borrador editable. Sin número configurado no existe. */
import { SendHorizontal } from 'lucide-react'
import { useCallback, useState } from 'react'
import { enlaceWhatsApp } from '../sitio/config'
import { useContacto } from '../sitio/contacto'
import { LogoRed } from '../sitio/Redes'
import { useBajando } from './useBajando'
import { Ventana } from './Ventana'

const CONSULTAS = [
  ['Duda sobre un modo', 'Hola, tengo una duda sobre un modo de Hornada.'],
  ['Algo no funciona', 'Hola, encontré un problema en Hornada: '],
  ['Idea para el juego', 'Hola, tengo una idea para Hornada: '],
  ['Usarlo en mi clase o evento', 'Hola, quiero usar Hornada en una actividad.'],
]

export function WidgetWhatsApp() {
  const [abierto, setAbierto] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const cerrar = useCallback(() => setAbierto(false), [])
  const numero = useContacto().whatsapp
  const bajando = useBajando()
  if (!numero) return null

  if (!abierto)
    return (
      <button type="button" onClick={() => setAbierto(true)} aria-label="Escribir por WhatsApp" className={`fixed bottom-3 right-3 z-40 grid transition-transform ${bajando ? 'max-sm:translate-y-24' : ''} size-14 cursor-pointer place-items-center rounded-full border-0 bg-[#25d366] text-white shadow-xl transition hover:scale-105 sm:bottom-5 sm:right-5 sm:size-16`}>
        <LogoRed red="whatsapp" className="size-8" />
      </button>
    )

  return (
    <Ventana titulo="WhatsApp" subtitulo={`+${numero}`} lado="derecha" alCerrar={cerrar} icono={<span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#25d366] text-white"><LogoRed red="whatsapp" className="size-6" /></span>}>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
        <p className="m-0 text-left text-sm text-suave">¿Sobre qué quieres escribir? El texto se puede editar.</p>
        {CONSULTAS.map(([nombre, texto]) => (
          <button key={nombre} type="button" aria-pressed={mensaje === texto} onClick={() => setMensaje(texto)} className="min-h-11 cursor-pointer rounded-2xl border border-borde bg-fondo px-3 text-left text-sm font-bold text-texto aria-pressed:border-[#25d366]">
            {nombre}
          </button>
        ))}
        {mensaje.trim() && (
          <p className="aparece m-0 ml-auto max-w-[88%] break-words rounded-2xl rounded-br-sm bg-[#25d366] px-3 py-2 text-left text-sm font-semibold text-[#06230f]">
            {mensaje}
            <span className="block text-right text-xs opacity-70">Así llega</span>
          </p>
        )}
      </div>
      <form
        className="flex shrink-0 gap-2 border-t border-borde p-3"
        onSubmit={(e) => {
          e.preventDefault()
          window.open(enlaceWhatsApp(numero, mensaje), '_blank', 'noopener,noreferrer')
          cerrar()
        }}
      >
        <input data-foco value={mensaje} onChange={(e) => setMensaje(e.target.value)} maxLength={300} aria-label="Tu mensaje" placeholder="Escribe tu mensaje" className="min-h-11 min-w-0 flex-1 rounded-full border border-borde bg-fondo px-4 text-base text-texto" />
        <button type="submit" disabled={!mensaje.trim()} aria-label="Abrir WhatsApp con este mensaje" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#25d366] text-[#06230f] disabled:opacity-40">
          <SendHorizontal aria-hidden className="size-5" />
        </button>
      </form>
    </Ventana>
  )
}
