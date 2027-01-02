/** Al terminar: descargar la tarjeta de obra y retar a alguien con las mismas piezas. */
import { Download, Link2 } from 'lucide-react'
import { useState } from 'react'
import { COLORES } from '../dibujo/colores'
import { useAjustes } from '../estado/contexto'
import type { Sesion } from '../juego/sesion'
import { MODOS } from '../motor/modos'
import { coloresDe } from '../taller/coleccion'
import { enlaceDe, type Desafio } from '../taller/retoEnlace'
import { tarjetaSvg } from '../taller/tarjeta'
import { Boton } from './Boton'
import { numero, tiempo } from './formato'

export function Compartir({ sesion, ganada }: { sesion: Sesion; ganada: boolean }) {
  const { ajustes } = useAjustes()
  const [copiado, setCopiado] = useState('')
  const { partida, modo } = sesion
  const svg = tarjetaSvg({
    modo: MODOS[modo].nombre, puntos: numero(partida.juego.puntuacion), lineas: partida.juego.lineas, tiempo: tiempo(partida.tiempoMs),
    rejilla: partida.juego.rejilla, colores: coloresDe(ajustes.esmaltado, ajustes.daltonismo) ?? COLORES[ajustes.tema],
  })
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const meta = modo === 'sprint' ? (ganada ? Math.round(partida.tiempoMs) : 0) : partida.juego.puntuacion
  const retable = (modo === 'maraton' || modo === 'ultra' || modo === 'sprint') && meta > 0

  const retar = () => {
    const d: Desafio = { modo: modo as Desafio['modo'], semilla: partida.config.semilla, meta, nombre: 'Un amigo' }
    const enlace = enlaceDe(d, location.origin)
    void navigator.clipboard.writeText(enlace).then(() => setCopiado('Enlace del reto copiado.'), () => setCopiado(enlace))
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <img src={url} alt="Tarjeta de obra con tu muro final" className="cae w-40 rounded-xl border border-borde shadow-xl" />
      <div className="flex flex-wrap justify-center gap-2">
        <a href={url} download={`hornada-${modo}.svg`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-borde px-3 text-sm font-bold text-texto no-underline hover:border-maiz">
          <Download aria-hidden className="size-4" /> Guardar tarjeta
        </a>
        {retable && <Boton onClick={retar}><Link2 aria-hidden className="size-4" /> Retar con este muro</Boton>}
      </div>
      {copiado && <p role="status" className="m-0 break-all text-sm text-esmalte">{copiado}</p>}
    </div>
  )
}
