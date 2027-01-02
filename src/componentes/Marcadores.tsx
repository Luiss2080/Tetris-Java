import { MODOS } from '../motor/modos'
import type { Sesion } from '../juego/sesion'
import { textoMeta } from '../taller/campania'
import { numero, tiempo } from './formato'

function Dato({ titulo, valor, tono = 'text-texto' }: { titulo: string; valor: string; tono?: string }) {
  return (
    <div className="ladrillo px-2 py-1.5 text-center">
      <div className="text-xs font-semibold text-suave">{titulo}</div>
      <div className={`font-titulo text-lg font-extrabold tabular-nums lg:text-2xl ${tono}`}>{valor}</div>
    </div>
  )
}

export function Marcadores({ sesion }: { sesion: Sesion }) {
  const { partida, modo } = sesion
  const info = MODOS[modo]
  const { obra } = partida.config
  const limite = obra?.limiteMs ?? info.limiteMs
  const reloj = limite ? Math.max(0, limite - partida.tiempoMs) : partida.tiempoMs
  const lineas = info.metaLineas ? `${Math.min(partida.juego.lineas, info.metaLineas)}/${info.metaLineas}` : numero(partida.juego.lineas)
  return (
    <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-2 lg:gap-2">
      {obra && (
        <div className="ladrillo col-span-full px-2 py-1.5 text-center" role="status">
          <div className="text-xs font-semibold text-suave">Meta: {textoMeta(obra.tipo, obra.valor)}</div>
          <progress value={Math.min(partida.avanceObra, obra.valor)} max={obra.valor} aria-label="Avance del nivel" className="h-2 w-full" />
        </div>
      )}
      <Dato titulo="Puntos" valor={numero(partida.juego.puntuacion)} tono="text-maiz" />
      <Dato titulo="Líneas" valor={lineas} tono="text-esmalte" />
      <Dato titulo="Nivel" valor={String(partida.nivel)} tono="text-brasa" />
      <Dato titulo={limite ? 'Quedan' : 'Tiempo'} valor={tiempo(reloj)} />
    </div>
  )
}
