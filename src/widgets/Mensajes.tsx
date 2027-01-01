/** Burbujas, opciones y resumen de la conversación. */
import { Pencil } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { Mensaje } from '../chat/tipos'
import { enlaceWhatsApp } from '../sitio/config'
import { useContacto } from '../sitio/contacto'

interface Props {
  mensajes: Mensaje[]
  escribiendo: boolean
  alEnviar: (etiqueta: string, valor?: string) => void
  alNavegar: () => void
}

const PILDORA = 'min-h-9 cursor-pointer rounded-full border border-borde bg-fondo px-3 text-sm font-semibold text-texto transition hover:border-maiz'

export function Mensajes({ mensajes, escribiendo, alEnviar, alNavegar }: Props) {
  const zona = useRef<HTMLDivElement>(null)
  const { whatsapp } = useContacto()
  useEffect(() => {
    const z = zona.current
    if (!z || mensajes.length < 2) return
    const ultima = [...z.querySelectorAll<HTMLElement>('[data-yo]')].at(-1)
    z.scrollTop = ultima ? ultima.offsetTop - 12 : z.scrollHeight
  }, [mensajes, escribiendo])

  return (
    <div ref={zona} role="log" aria-live="polite" className="relative flex min-h-0 flex-1 flex-col gap-2 fondo-ladrillos overflow-y-auto overscroll-contain p-3 text-left">
      {mensajes.map((m, i) => {
        const ultimo = i === mensajes.length - 1
        if (m.de === 'yo') return <p key={m.id} data-yo className="aparece m-0 ml-auto max-w-[85%] rounded-xl rounded-br-none border-b-4 border-black/30 bg-maiz px-3 py-2 text-sm font-semibold text-fondo">{m.texto}</p>
        return (
          <div key={m.id} className="aparece flex max-w-[92%] flex-col gap-2">
            <p className="m-0 w-fit whitespace-pre-line rounded-xl rounded-bl-none border border-l-4 border-borde border-l-brasa bg-panel px-3 py-2 text-sm leading-relaxed shadow-lg">{m.texto}</p>
            {m.resumen && (
              <dl className="m-0 rounded-2xl border border-esmalte px-3 py-1 text-sm">
                {m.resumen.map((f) => (
                  <div key={f.campo} className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-suave">{f.etiqueta}</dt>
                    <dd className="m-0 grow text-right font-bold">{f.valor}</dd>
                    {ultimo && (
                      <button type="button" aria-label={`Cambiar ${f.etiqueta.toLowerCase()}`} onClick={() => alEnviar(`Cambiar ${f.etiqueta.toLowerCase()}`, `guia:editar:${f.campo}`)} className="grid size-8 cursor-pointer place-items-center rounded-full border border-borde bg-panel text-esmalte">
                        <Pencil aria-hidden className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </dl>
            )}
            {(m.enlaces || (m.whatsapp && whatsapp)) && (
              <div className="flex flex-wrap gap-1.5">
                {m.enlaces?.map((e) => <Link key={e.ruta} to={e.ruta} onClick={alNavegar} className="rounded-full bg-esmalte px-3 py-1.5 text-sm font-bold text-fondo no-underline">{e.etiqueta}</Link>)}
                {m.whatsapp && whatsapp && <a href={enlaceWhatsApp(whatsapp, m.whatsapp)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25d366] px-3 py-1.5 text-sm font-bold text-[#06230f] no-underline">Enviar por WhatsApp</a>}
              </div>
            )}
            {m.opciones && ultimo && !escribiendo && (
              <div className="flex flex-wrap gap-1.5">
                {m.opciones.map((o) => <button key={o.valor} type="button" onClick={() => alEnviar(o.etiqueta, o.valor)} className={PILDORA}>{o.etiqueta}</button>)}
              </div>
            )}
          </div>
        )
      })}
      {escribiendo && (
        <span role="status" aria-label="Tito está escribiendo" className="flex w-fit gap-1 rounded-full border border-borde bg-fondo px-3 py-2.5">
          {[0, 1, 2].map((p) => <span key={p} style={{ animationDelay: `${p * 140}ms` }} className="flota size-1.5 rounded-full bg-maiz" />)}
        </span>
      )}
    </div>
  )
}
