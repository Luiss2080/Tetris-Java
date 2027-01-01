/** El piloto jugando de verdad en la portada. */
import { useEffect, useState } from 'react'
import { decidir } from '../../ia/niveles'
import { Juego } from '../../motor/juego'
import { copiar } from '../../motor/tablero'
import { Muro } from './Muro'

const nuevo = () => new Juego(7)

function jugar(juego: Juego) {
  const m = decidir(juego, 'oficial')
  if (!m) return juego.despejar()
  juego.actual = { tipo: m.tipo, x: m.x, y: m.y, rot: m.rot }
  juego.fijar()
  if (juego.terminado || juego.rejilla.slice(0, 12).some((f) => f.some(Boolean))) juego.despejar()
}

export function MuroVivo() {
  const [estado, setEstado] = useState(() => {
    const juego = nuevo()
    for (let i = 0; i < 14; i++) jugar(juego)
    return { juego, rejilla: copiar(juego.rejilla), lineas: juego.lineas }
  })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const reloj = setInterval(() => {
      setEstado(({ juego }) => {
        jugar(juego)
        return { juego, rejilla: copiar(juego.rejilla), lineas: juego.lineas }
      })
    }, 900)
    return () => clearInterval(reloj)
  }, [])

  return (
    <figure className="m-0 flex w-full max-w-56 flex-col items-center gap-2">
      <Muro rejilla={estado.rejilla} desde={10} etiqueta="El piloto levantando un muro" className="w-full" />
      <figcaption className="rounded-full border border-borde bg-panel px-3 py-1 text-xs font-bold">Piloto en vivo · {estado.lineas} hiladas</figcaption>
    </figure>
  )
}
