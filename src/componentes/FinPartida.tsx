import { Link } from 'react-router-dom'
import type { Resumen } from '../juego/cierre'
import type { Sesion } from '../juego/sesion'
import { Boton } from './Boton'
import { claseBoton } from './claseBoton'
import { Dialogo } from './Dialogo'
import { numero, tiempo } from './formato'
import { Mascota } from './Mascota'

interface Props {
  sesion: Sesion
  resumen: Resumen
  alRepetir: () => void
  alVer: () => void
  alCerrar: () => void
  nota?: string
}

function titulo({ modo, reproductor }: Sesion, ganada: boolean): string {
  if (reproductor) return 'Fin de la repetición'
  if (modo === 'duelo') return ganada ? 'Ganaste el duelo' : 'Ganó el piloto'
  if (modo === 'sprint' && ganada) return '40 hiladas listas'
  if (modo === 'ultra' && ganada) return 'Se acabó el tiempo'
  return 'El muro llegó al techo'
}

export function FinPartida({ sesion, resumen, alRepetir, alVer, alCerrar, nota }: Props) {
  const { partida } = sesion
  const datos = [
    ['Puntos', numero(partida.juego.puntuacion)],
    ['Líneas', numero(partida.juego.lineas)],
    ['Tiempo', tiempo(partida.tiempoMs)],
    ['Piezas', numero(partida.piezas)],
  ]
  return (
    <Dialogo titulo={titulo(sesion, resumen.ganada)} alCerrar={alCerrar}>
      <Mascota animo={resumen.ganada ? 'feliz' : 'preocupado'} className="flota size-24" />
      <dl className="m-0 grid w-full grid-cols-2 gap-2">
        {datos.map(([n, v]) => (
          <div key={n} className="rounded-xl border border-borde p-2">
            <dt className="text-sm text-suave">{n}</dt>
            <dd className="m-0 font-titulo text-2xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      {resumen.puesto && <p className="m-0 font-bold text-maiz">Entraste al puesto {resumen.puesto} de los récords.</p>}
      {nota && <p role="status" className="m-0 font-bold">{nota}</p>}
      {sesion.usoPiloto && <p className="m-0 text-sm text-suave">Usaste el piloto: esta partida no cuenta para récords.</p>}
      {resumen.logros.map((l) => (
        <p key={l.id} className="m-0 font-bold text-esmalte">Logro nuevo: {l.nombre}</p>
      ))}
      <div className="flex flex-wrap justify-center gap-2">
        <Boton tono="brasa" onClick={alRepetir}>Otra vez</Boton>
        {!sesion.reproductor && <Boton tono="maiz" onClick={alVer}>Ver repetición</Boton>}
        <Link to="/" className={claseBoton('contorno')}>Salir</Link>
      </div>
    </Dialogo>
  )
}
