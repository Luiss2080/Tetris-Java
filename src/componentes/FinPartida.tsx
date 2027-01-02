import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Confeti } from '../arte/Confeti'
import { useAjustes } from '../estado/contexto'
import { superado, type Desafio } from '../taller/retoEnlace'
import { siguienteDe, type Nivel } from '../taller/campania'
import { Compartir } from './Compartir'
import { ResumenFin } from './ResumenFin'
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
  desafio?: Desafio | null
  nivel?: Nivel
  alSeguir?: (id: string) => void
}

function titulo({ modo, reproductor, partida, usoPiloto }: Sesion, ganada: boolean): string {
  if (reproductor) return 'Fin de la repetición'
  if (partida.config.obra && ganada && usoPiloto) return 'Lo terminó el piloto'
  if (partida.config.obra) return ganada ? 'Nivel superado' : 'El nivel queda pendiente'
  if (modo === 'duelo') return ganada ? 'Ganaste el duelo' : 'Ganó el piloto'
  if (modo === 'sprint' && ganada) return '40 hiladas listas'
  if (modo === 'ultra' && ganada) return 'Se acabó el tiempo'
  return 'El muro llegó al techo'
}

export function FinPartida({ sesion, resumen, alRepetir, alVer, alCerrar, nota, desafio, nivel, alSeguir }: Props) {
  const siguiente = nivel && resumen.estrellas ? siguienteDe(nivel.id) : undefined
  const { partida } = sesion
  // Quien viene soltando piezas con Espacio no debe cerrar el resumen sin verlo.
  useEffect(() => {
    const hasta = performance.now() + 1200
    const frenar = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && (performance.now() < hasta || e.repeat)) e.preventDefault()
    }
    window.addEventListener('keydown', frenar, true)
    window.addEventListener('keyup', frenar, true)
    return () => {
      window.removeEventListener('keydown', frenar, true)
      window.removeEventListener('keyup', frenar, true)
    }
  }, [])
  const { ajustes } = useAjustes()
  const venciste = desafio && !sesion.usoPiloto ? superado(desafio, partida.juego.puntuacion, partida.tiempoMs, resumen.ganada) : false
  const celebra = venciste || resumen.puesto === 1 || resumen.logros.length > 0 || resumen.encargos.length > 0 || !!resumen.nivelNuevo
  const datos = [
    ['Puntos', numero(partida.juego.puntuacion)],
    ['Líneas', numero(partida.juego.lineas)],
    ['Tiempo', tiempo(partida.tiempoMs)],
    ['Piezas', numero(partida.piezas)],
  ]
  return (
    <Dialogo titulo={titulo(sesion, resumen.ganada)} alCerrar={alCerrar}>
      {celebra && <Confeti />}
      <Mascota sombrero={ajustes.sombrero} animo={resumen.ganada || celebra ? 'feliz' : 'preocupado'} className="flota size-24" />
      {desafio && <p role="status" className="m-0 rounded-xl border-2 border-maiz px-3 py-2 font-titulo text-lg font-extrabold">{venciste ? `Superaste el reto de ${desafio.nombre}` : `El reto de ${desafio.nombre} sigue en pie`}</p>}
      {resumen.xp > 0 && <p className="m-0 text-sm font-bold text-maiz">+{resumen.xp} puntos de obra{resumen.nivelNuevo ? ` · ¡Subiste al nivel ${resumen.nivelNuevo} del pase!` : ''}</p>}
      {resumen.encargos.map((e) => <p key={e.id} className="m-0 text-sm font-bold text-esmalte">Encargo cumplido: {e.texto}</p>)}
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
      <ResumenFin sesion={sesion} resumen={resumen} />
      {!sesion.reproductor && !sesion.usoPiloto && !nivel && <Compartir sesion={sesion} ganada={resumen.ganada} />}
      <div className="flex flex-wrap justify-center gap-2">
        {siguiente && alSeguir && <Boton tono="esmalte" onClick={() => alSeguir(siguiente.id)} data-foco>Siguiente nivel</Boton>}
        <Boton tono="brasa" onClick={alRepetir}>Otra vez</Boton>
        {!sesion.reproductor && <Boton tono="maiz" onClick={alVer}>Ver repetición</Boton>}
        <Link to={nivel ? '/campana' : '/'} className={claseBoton('contorno')}>{nivel ? 'Al mapa' : 'Salir'}</Link>
      </div>
    </Dialogo>
  )
}
