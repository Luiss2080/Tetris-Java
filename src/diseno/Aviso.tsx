/** Aviso de almacenamiento: no hay cookies ni rastreo, solo datos del juego en el navegador. */
import { useState } from 'react'
import { Link } from 'react-router-dom'

const CLAVE = 'hornada:aviso'

export function Aviso() {
  const [visible, setVisible] = useState(() => localStorage.getItem(CLAVE) !== '1')
  if (!visible) return null
  return (
    <aside aria-label="Aviso de almacenamiento" className="aparece fixed inset-x-3 bottom-20 z-30 mx-auto flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-2xl border border-borde bg-panel p-3 text-center text-sm shadow-2xl sm:bottom-5">
      <span>Sin cookies de rastreo: tus récords y ajustes se guardan en este navegador. <Link to="/cookies" className="text-maiz">Saber más</Link></span>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(CLAVE, '1')
          setVisible(false)
        }}
        className="min-h-10 cursor-pointer rounded-full border-0 bg-esmalte px-4 font-bold text-fondo"
      >
        Entendido
      </button>
    </aside>
  )
}
