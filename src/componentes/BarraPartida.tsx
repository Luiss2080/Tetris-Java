import { Bot, Lightbulb, Pause, Volume2, VolumeX } from 'lucide-react'
import { useAjustes } from '../estado/contexto'
import { MODOS } from '../motor/modos'
import type { Sesion } from '../juego/sesion'
import { Boton } from './Boton'

interface Props {
  sesion: Sesion
  alPausar: () => void
  alPiloto: () => void
  titulo?: string
  /** En las partidas clasificadas no hay pista. */
  sinPista?: boolean
}

export function BarraPartida({ sesion, alPausar, alPiloto, titulo, sinPista }: Props) {
  const { ajustes, cambiar } = useAjustes()
  const repeticion = !!sesion.reproductor
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <h1 className="m-0 text-xl font-extrabold sm:text-3xl">
        {repeticion ? 'Repetición' : (titulo ?? MODOS[sesion.modo].nombre)}
      </h1>
      <div className="flex gap-1.5">
        {!repeticion && (
          <>
            <Boton tono={sesion.automatico ? 'esmalte' : 'contorno'} aria-pressed={sesion.automatico} onClick={alPiloto} className="!px-3">
              <Bot aria-hidden className="size-5" /> <span className="max-sm:sr-only">Piloto</span>
            </Boton>
            {!sinPista && (
              <Boton tono={ajustes.pista ? 'maiz' : 'contorno'} aria-pressed={ajustes.pista} onClick={() => cambiar({ pista: !ajustes.pista })} className="!px-3">
                <Lightbulb aria-hidden className="size-5" /> <span className="max-sm:sr-only">Pista</span>
              </Boton>
            )}
          </>
        )}
        <Boton onClick={() => cambiar({ silencio: !ajustes.silencio })} aria-label={ajustes.silencio ? 'Activar sonido' : 'Silenciar'} className="!px-3">
          {ajustes.silencio ? <VolumeX aria-hidden className="size-5" /> : <Volume2 aria-hidden className="size-5" />}
        </Boton>
        <Boton onClick={alPausar} aria-label="Pausar" className="!px-3">
          <Pause aria-hidden className="size-5" />
        </Boton>
      </div>
    </div>
  )
}
