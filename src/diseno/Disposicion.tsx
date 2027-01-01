/** Armazón de la web. El tramo 2 añade aquí pie, chat y WhatsApp. */
import { Outlet } from 'react-router-dom'
import { Cabecera } from './Cabecera'

export function Disposicion() {
  return (
    <>
      <Cabecera />
      <main>
        <Outlet />
      </main>
    </>
  )
}
