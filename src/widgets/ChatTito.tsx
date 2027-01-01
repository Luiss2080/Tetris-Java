/** Tito a la izquierda: botón con saludo e insignia, y ventana de chat. */
import { RotateCcw, SendHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCharla } from '../chat/useCharla'
import { Mascota } from '../componentes/Mascota'
import { Mensajes } from './Mensajes'
import { useBajando } from './useBajando'
import { useMirada } from './useMirada'
import { Ventana } from './Ventana'

const VISTO = 'hornada:saludo-visto'

interface Props {
  abierto: boolean
  alCambiar: (abierto: boolean) => void
}

export function ChatTito({ abierto, alCambiar }: Props) {
  const { mensajes, escribiendo, enviar, reiniciar } = useCharla()
  const [texto, setTexto] = useState('')
  const [globo, setGlobo] = useState(false)
  const [nuevo, setNuevo] = useState(() => sessionStorage.getItem(VISTO) !== '1')
  const boton = useRef<HTMLButtonElement>(null)
  useMirada(boton)
  const bajando = useBajando()

  const apagar = useCallback(() => {
    sessionStorage.setItem(VISTO, '1')
    setGlobo(false)
  }, [])

  useEffect(() => {
    if (sessionStorage.getItem(VISTO) === '1') return
    const salir = setTimeout(() => setGlobo(true), 5000)
    const irse = setTimeout(() => setGlobo(false), 12000)
    return () => {
      clearTimeout(salir)
      clearTimeout(irse)
    }
  }, [])

  const abrir = () => {
    apagar()
    setNuevo(false)
    alCambiar(true)
  }
  const cerrar = useCallback(() => alCambiar(false), [alCambiar])

  if (abierto)
    return (
      <Ventana
        titulo="Tito"
        subtitulo={escribiendo ? 'escribiendo…' : 'Hornero de guardia'}
        lado="izquierda"
        alCerrar={cerrar}
        icono={<Mascota animo={escribiendo ? 'preocupado' : 'feliz'} className="size-12 shrink-0" />}
        acciones={
          <button type="button" onClick={reiniciar} aria-label="Empezar de nuevo" title="Empezar de nuevo" className="grid size-9 cursor-pointer place-items-center rounded-full border border-borde bg-fondo text-texto hover:border-maiz">
            <RotateCcw aria-hidden className="size-4" />
          </button>
        }
      >
        <Mensajes mensajes={mensajes} escribiendo={escribiendo} alEnviar={enviar} alNavegar={cerrar} />
        <form
          className="flex shrink-0 gap-2 border-t border-borde p-3"
          onSubmit={(e) => {
            e.preventDefault()
            enviar(texto.trim())
            setTexto('')
          }}
        >
          <input data-foco value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={200} aria-label="Tu consulta" placeholder="Escribe tu consulta" className="min-h-11 min-w-0 flex-1 rounded-full border border-borde bg-fondo px-4 text-base text-texto" />
          <button type="submit" disabled={!texto.trim()} aria-label="Enviar" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-maiz text-fondo disabled:opacity-40">
            <SendHorizontal aria-hidden className="size-5" />
          </button>
        </form>
      </Ventana>
    )

  return (
    <div className={`fixed bottom-3 left-3 z-40 flex items-end gap-2 transition-transform sm:bottom-5 sm:left-5 ${bajando ? 'max-sm:translate-y-24' : ''}`}>
      <button ref={boton} type="button" onClick={abrir} aria-label="Abrir el chat con Tito" className="relative grid size-14 cursor-pointer place-items-center rounded-full border-2 border-maiz bg-panel shadow-xl transition hover:scale-105 sm:size-16">
        <Mascota className="flota size-12 sm:size-14" />
        {nuevo && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brasa text-xs font-bold text-fondo">1</span>}
      </button>
      {globo && (
        <span className="aparece max-sm:hidden mb-2 flex items-center gap-1 rounded-2xl rounded-bl-sm border border-borde bg-panel py-1 pl-3 pr-1 shadow-xl">
          <button type="button" onClick={abrir} className="cursor-pointer border-0 bg-transparent text-sm font-bold text-texto">¿Buscas tu modo?</button>
          <button type="button" onClick={apagar} aria-label="Cerrar saludo" className="grid size-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-suave">
            <X aria-hidden className="size-3.5" />
          </button>
        </span>
      )}
    </div>
  )
}
