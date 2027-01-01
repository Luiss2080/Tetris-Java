import { MODOS } from '../motor/modos'
import type { Sesion } from '../juego/sesion'
import { numero, tiempo } from './formato'

function Dato({ titulo, valor, tono = 'text-texto' }: { titulo: string; valor: string; tono?: string }) {
  return (
    <div className="rounded-xl border border-borde bg-panel px-2 py-1.5 text-center">
      <div className="text-xs font-semibold text-suave">{titulo}</div>
      <div className={`font-titulo text-lg font-extrabold tabular-nums lg:text-2xl ${tono}`}>{valor}</div>
    </div>
  )
}

export function Marcadores({ sesion }: { sesion: Sesion }) {
  const { partida, modo } = sesion
  const info = MODOS[modo]
  const reloj = info.limiteMs ? Math.max(0, info.limiteMs - partida.tiempoMs) : partida.tiempoMs
  const lineas = info.metaLineas ? `${Math.min(partida.juego.lineas, info.metaLineas)}/${info.metaLineas}` : numero(partida.juego.lineas)
  return (
    <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-2 lg:gap-2">
      <Dato titulo="Puntos" valor={numero(partida.juego.puntuacion)} tono="text-maiz" />
      <Dato titulo="Líneas" valor={lineas} tono="text-esmalte" />
      <Dato titulo="Nivel" valor={String(partida.nivel)} tono="text-brasa" />
      <Dato titulo={info.limiteMs ? 'Quedan' : 'Tiempo'} valor={tiempo(reloj)} />
    </div>
  )
}
