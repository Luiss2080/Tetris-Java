/** «Necesito…»: arma un mensaje para WhatsApp; sin número, abre a Tito. */
import { useState } from 'react'
import { Mascota } from '../componentes/Mascota'
import { enlaceWhatsApp } from '../sitio/config'
import { useContacto } from '../sitio/contacto'

const EJEMPLOS = ['aprender a encajar sin dejar huecos', 'un duelo para mi clase', 'entender cómo piensa el piloto']

export function BandaPie({ alPreguntar }: { alPreguntar: () => void }) {
  const [texto, setTexto] = useState('')
  const [ejemplo, setEjemplo] = useState(0)
  const numero = useContacto().whatsapp

  return (
    <div className="grid items-center gap-8 border-b border-borde pb-8 lg:grid-cols-[2fr_3fr]">
      <div className="text-center lg:text-left">
        <h2 className="m-0 text-3xl font-extrabold">Cuéntanos tu hueco. <span className="text-maiz">Ponemos el ladrillo.</span></h2>
        <p className="m-0 mt-1 text-sm text-suave">{numero ? 'Completa la frase y seguimos por WhatsApp.' : 'Completa la frase o pregúntale a Tito.'}</p>
      </div>
      <form
        className="relative mt-6 lg:mt-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (numero) window.open(enlaceWhatsApp(numero, `Hola, necesito ${texto.trim() || EJEMPLOS[ejemplo]}`), '_blank', 'noopener,noreferrer')
          else alPreguntar()
        }}
      >
        <Mascota animo={texto ? 'feliz' : 'normal'} className="absolute -top-11 left-6 size-14" />
        <div className="relative flex items-center gap-2 rounded-full border border-maiz bg-fondo p-1.5 pl-4 max-sm:flex-col max-sm:rounded-3xl max-sm:p-3">
          <label className="flex min-w-0 flex-1 items-center gap-2 max-sm:w-full">
            <b className="text-maiz">Necesito</b>
            <input value={texto} maxLength={200} onChange={(e) => setTexto(e.target.value)} onBlur={() => setEjemplo((i) => (i + 1) % EJEMPLOS.length)} placeholder={EJEMPLOS[ejemplo]} className="min-h-11 min-w-0 flex-1 border-0 bg-transparent text-base text-texto" />
          </label>
          <button type="submit" className="min-h-11 cursor-pointer rounded-full border-0 bg-maiz px-5 font-titulo font-extrabold text-fondo max-sm:w-full">
            {numero ? 'Enviar por WhatsApp' : 'Preguntar a Tito'}
          </button>
        </div>
      </form>
    </div>
  )
}
