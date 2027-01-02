/** Armazón de la web. Durante la partida no hay pie ni widgets que tapen el juego. */
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ChatTito } from '../widgets/ChatTito'
import { WidgetWhatsApp } from '../widgets/WidgetWhatsApp'
import { Aviso } from './Aviso'
import { Cabecera } from './Cabecera'
import { Migas } from './Migas'
import { Pie } from './Pie'
import { useAncla } from './useAncla'

export function Disposicion() {
  const enJuego = useLocation().pathname.match(/^\/(jugar|obra)\//) !== null
  const [chat, setChat] = useState(false)
  useAncla()
  return (
    <>
      <Cabecera enJuego={enJuego} />
      {!enJuego && <Aviso />}
      <main>
        {!enJuego && <Migas />}
        <Outlet />
      </main>
      {!enJuego && (
        <>
          <Pie alPreguntar={() => setTimeout(() => setChat(true))} />

          <ChatTito abierto={chat} alCambiar={setChat} />
          <WidgetWhatsApp />
        </>
      )}
    </>
  )
}
