/** Pantalla de una partida concreta (se vuelve a montar al reiniciar). */
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { tocarMusica, detenerMusica } from '../audio/musica'
import { Atajos } from '../componentes/Atajos'
import { BarraPartida } from '../componentes/BarraPartida'
import { CLAVE_TUTORIAL, Tutorial } from '../componentes/Tutorial'
import { Boton } from '../componentes/Boton'
import { claseBoton } from '../componentes/claseBoton'
import { Segmentos } from '../componentes/Campos'
import { Reserva, Siguientes } from '../componentes/Colas'
import { Consejo } from '../componentes/Consejo'
import { Dialogo } from '../componentes/Dialogo'
import { numero, tiempo } from '../componentes/formato'
import { FinPartida } from '../componentes/FinPartida'
import { Marcadores } from '../componentes/Marcadores'
import { TableroLienzo } from '../componentes/TableroLienzo'
import { Tactil } from '../componentes/Tactil'
import { ajustesClasificados } from '../compartido/reglas'
import { useCuenta } from '../cuenta/contexto'
import { Efectos } from '../dibujo/particulas'
import { NIVELES_IA } from '../ia/niveles'
import { useAjustes } from '../estado/contexto'
import { cerrarSesion, type Resumen } from '../juego/cierre'
import { Sesion } from '../juego/sesion'
import type { Admision } from '../juego/useBoleto'
import { useBucle } from '../juego/useBucle'
import { useEntrada } from '../juego/useEntrada'
import { useEnvioPartida } from '../juego/useEnvioPartida'
import { useGestos } from '../juego/useGestos'
import { MODOS, type Modo } from '../motor/modos'
import type { Repeticion } from '../motor/repeticion'
import { coloresDe } from '../taller/coleccion'
import type { Desafio } from '../taller/retoEnlace'
import { DIFICULTADES, obraDe, textoMeta, type Nivel } from '../taller/campania'

interface Props {
  modo: Modo
  repeticion?: Repeticion
  alReiniciar: () => void
  alVer: () => void
  admision: Admision
  reto?: boolean
  desafio?: Desafio | null
  /** Nivel de campaña que se está jugando. */
  nivel?: Nivel
  alSeguir?: (id: string) => void
}

type Fase = 'listo' | 'jugando' | 'pausa' | 'fin'

export function Partida({ modo, repeticion, alReiniciar, alVer, admision, reto, desafio, nivel, alSeguir }: Props) {
  const { ajustes, cambiar, almacen } = useAjustes()
  const { sincronizar } = useCuenta()
  const { boleto, aviso } = admision
  const [sesion] = useState(() => new Sesion(modo, boleto || desafio ? ajustesClasificados(ajustes) : ajustes, repeticion, boleto?.semilla ?? desafio?.semilla, nivel && obraDe(nivel, ajustes.dificultad)))
  const envio = useEnvioPartida(boleto)
  const [efectos] = useState(() => ({ yo: new Efectos(), rival: new Efectos() }))
  const [fase, setFase] = useState<Fase>('listo')
  const [resumen, setResumen] = useState<Resumen | null>(null)
  const [velocidad, setVelocidad] = useState(1)
  const [, refrescar] = useState(0)
  const activo = fase === 'jugando'
  const [ayuda, setAyuda] = useState<'tutorial' | 'atajos' | null>(() => (!repeticion && !almacen.leer(CLAVE_TUTORIAL, false) ? 'tutorial' : null))

  const pausar = useCallback(() => setFase((f) => (f === 'jugando' ? 'pausa' : f === 'fin' ? f : 'jugando')), [])
  const alternarPiloto = () => {
    sesion.alternarPiloto()
    refrescar((n) => n + 1)
  }
  const alOrden = (orden: 'pausa' | 'piloto' | 'pista') => {
    if (orden === 'pausa') pausar()
    else if (orden === 'piloto') alternarPiloto()
    else if (!boleto) cambiar({ pista: !ajustes.pista })
  }
  const { pulsar, soltar, repetir } = useEntrada({ sesion, ajustes, activo, alOrden: (o) => !ayuda && alOrden(o) })
  const gestos = useGestos(sesion, activo)
  useBucle({
    sesion, ajustes, efectos, repetir, velocidad, corriendo: activo,
    alTerminar: () => {
      setResumen(cerrarSesion(sesion, almacen, undefined, nivel?.id))
      if (!sesion.reproductor) void envio.enviar(sesion).then(sincronizar)
      setFase('fin')
    },
  })

  // «?» abre los atajos y R reinicia desde la pausa.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ayuda) return
      if (e.key === '?') {
        setFase((f) => (f === 'jugando' ? 'pausa' : f))
        setAyuda('atajos')
      } else if (e.code === 'KeyR' && fase === 'pausa' && !Object.values(ajustes.controles).includes('KeyR')) alReiniciar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [ayuda, fase, ajustes.controles, alReiniciar])

  // La partida puede arrancar con el botón, Escape o la tecla de pausa.
  const { empezar } = envio
  useEffect(() => {
    if (activo) empezar()
  }, [activo, empezar])

  useEffect(() => {
    if (activo && !ajustes.silencio) tocarMusica()
    else detenerMusica()
    return detenerMusica
  }, [activo, ajustes.silencio, ajustes.musica])

  useEffect(() => {
    const ocultar = () => document.hidden && setFase((f) => (f === 'jugando' ? 'pausa' : f))
    document.addEventListener('visibilitychange', ocultar)
    return () => document.removeEventListener('visibilitychange', ocultar)
  }, [])

  const vista = () => ({
    tema: ajustes.tema, estilo: ajustes.estilo, fantasma: ajustes.fantasma, colores: coloresDe(ajustes.esmaltado, ajustes.daltonismo),
    pista: ajustes.pista && !boleto && !sesion.automatico && !sesion.reproductor ? sesion.pista() : null,
  })
  const tablero = sesion.rival ? 'w-[min(62vw,calc((100dvh-25rem)/2))] lg:w-[min(21rem,calc((100dvh-11rem)/2))]' : 'w-[min(82vw,calc((100dvh-25rem)/2))] lg:w-[min(23rem,calc((100dvh-11rem)/2))]'

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-2 px-3 py-2 lg:gap-4">
      <BarraPartida sesion={sesion} alPausar={pausar} alPiloto={alternarPiloto} titulo={nivel?.nombre ?? (reto ? 'Reto diario' : undefined)} sinPista={Boolean(boleto)} />
      {sesion.reproductor && (
        <Segmentos etiqueta="Velocidad de la repetición" valor={velocidad} alElegir={setVelocidad} opciones={[[1, 'x1'], [2, 'x2'], [4, 'x4']]} />
      )}
      <div className="grid w-full items-start justify-center gap-2 lg:grid-cols-[16rem_auto_16rem] lg:gap-6">
        <aside className="flex flex-col gap-3 max-lg:order-first">
          <div className="max-lg:hidden"><Reserva sesion={sesion} alGuardar={() => pulsar('reserva')} /></div>
          <Marcadores sesion={sesion} />
          <div className="flex justify-center gap-2 lg:hidden">
            <Reserva sesion={sesion} alGuardar={() => pulsar('reserva')} />
            <Siguientes sesion={sesion} cuantas={ajustes.siguientes} />
          </div>
          <div className="max-lg:hidden"><Consejo sesion={sesion} pista={ajustes.pista && !boleto} /></div>
        </aside>
        <div className="flex items-start justify-center gap-3">
          <TableroLienzo juego={sesion.partida.juego} vista={vista} efectos={efectos.yo} etiqueta="Tu tablero" className={`${tablero} min-w-32`} {...gestos} />
          {sesion.rival && (
            <div className="flex w-24 flex-col items-center gap-1 sm:w-32 lg:hidden">
              <TableroLienzo juego={sesion.rival.juego} vista={() => ({ tema: ajustes.tema, estilo: ajustes.estilo, fantasma: false })} efectos={efectos.rival} etiqueta="Tablero del piloto" className="w-full" />
              <span className="text-xs text-suave">Piloto: {sesion.rival.juego.lineas}</span>
            </div>
          )}
        </div>
        <aside className="flex flex-col items-stretch gap-3 max-lg:hidden">
          <Siguientes sesion={sesion} cuantas={ajustes.siguientes} />
          {sesion.rival && (
            <div className="flex flex-col items-center gap-1">
              <span className="font-titulo font-bold">{NIVELES_IA[ajustes.nivelIA].nombre}: {sesion.rival.juego.lineas} líneas</span>
              <TableroLienzo juego={sesion.rival.juego} vista={() => ({ tema: ajustes.tema, estilo: ajustes.estilo, fantasma: false })} efectos={efectos.rival} etiqueta="Tablero del piloto" className="w-40" />
            </div>
          )}
        </aside>
      </div>
      <Tactil pulsar={pulsar} soltar={soltar} />
      {ayuda === 'tutorial' && <Tutorial alTerminar={() => setAyuda(null)} />}
      {ayuda === 'atajos' && <Atajos alCerrar={() => setAyuda(null)} alTutorial={() => setAyuda('tutorial')} />}
      {!ayuda && fase === 'listo' && (
        <Dialogo titulo={repeticion ? 'Repetición' : nivel ? nivel.nombre : reto ? 'Reto diario' : MODOS[modo].nombre} alCerrar={pausar}>
          <p className="m-0 text-suave">{repeticion ? 'La última partida, paso a paso.' : nivel && sesion.partida.config.obra ? `Meta: ${textoMeta(nivel.tipo, nivel.valor)} en ${tiempo(sesion.partida.config.obra.limiteMs)}. Dificultad ${DIFICULTADES[ajustes.dificultad].nombre.toLowerCase()}.` : reto ? 'Dos minutos con las mismas piezas que todos hoy.' : MODOS[modo].lema}</p>
          {desafio && !repeticion && <p className="m-0 font-bold text-maiz">Reto de {desafio.nombre}: supera {desafio.modo === 'sprint' ? tiempo(desafio.meta) : `${numero(desafio.meta)} puntos`} con sus mismas piezas.</p>}
          {aviso && !repeticion && <p className="m-0 text-sm font-bold text-esmalte">{aviso}</p>}
          <Boton tono="brasa" onClick={pausar}>Empezar</Boton>
          <Link to={nivel ? '/campana' : '/'} className={claseBoton('contorno')}>Volver</Link>
        </Dialogo>
      )}
      {!ayuda && fase === 'pausa' && (
        <Dialogo titulo="En pausa" alCerrar={pausar}>
          <Boton tono="esmalte" onClick={pausar}>Reanudar</Boton>
          <Boton onClick={alReiniciar}>Reiniciar (R)</Boton>
          <Boton onClick={() => setAyuda('atajos')}>Atajos (?)</Boton>
          <Link to="/" className={claseBoton('contorno')}>Salir</Link>
        </Dialogo>
      )}
      {fase === 'fin' && resumen && <FinPartida sesion={sesion} resumen={resumen} alRepetir={alReiniciar} alVer={alVer} alCerrar={alReiniciar} nota={envio.nota} desafio={desafio} nivel={nivel} alSeguir={alSeguir} />}
    </div>
  )
}
