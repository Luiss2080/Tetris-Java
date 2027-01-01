import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Cargando } from '../arte/Cargando'
import { claseBoton } from '../componentes/claseBoton'
import { esClasificado, MODO_RETO, type Categoria } from '../compartido/reglas'
import { useCuenta } from '../cuenta/contexto'
import { useAjustes } from '../estado/contexto'
import { useBoleto } from '../juego/useBoleto'
import { MODOS, type Modo } from '../motor/modos'
import type { Repeticion } from '../motor/repeticion'
import { leerDesafio } from '../taller/retoEnlace'
import { Partida } from './Partida'

export function Jugar() {
  const { modo = '' } = useParams()
  if (modo !== 'reto' && !(modo in MODOS)) return <Navigate to="/" replace />
  return <Mesa key={modo} ruta={modo as Modo | 'reto'} />
}

function Mesa({ ruta }: { ruta: Modo | 'reto' }) {
  const { almacen } = useAjustes()
  const { usuario } = useCuenta()
  const [intento, setIntento] = useState<{ n: number; repeticion?: Repeticion }>({ n: 0 })
  const reto = ruta === 'reto'
  const { search } = useLocation()
  const desafio = intento.repeticion ? null : leerDesafio(ruta, search)
  const modo = reto ? MODO_RETO : ruta
  const categoria: Categoria | null = intento.repeticion || desafio ? null : reto ? 'reto' : esClasificado(modo) ? modo : null
  const admision = useBoleto(categoria, String(intento.n))

  if (admision.cargando) return <Cargando texto="Preparando el horno…" className="min-h-[60dvh]" />
  if (reto && !intento.repeticion && !admision.boleto) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <CalendarDays aria-hidden className="size-14 text-maiz" />
        <h1 className="m-0 text-3xl font-extrabold">Reto diario</h1>
        <p className="m-0 text-suave">{usuario ? admision.aviso.replace('No clasifica: ', '') : 'Necesitas una cuenta: así cada intento se cuenta y la marca se comprueba.'}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link to={usuario ? '/clasificacion?tabla=reto' : '/ingresar'} className={`${claseBoton('brasa')} no-underline`}>{usuario ? 'Ver la tabla de hoy' : 'Ingresar'}</Link>
          <Link to="/jugar/ultra" className={`${claseBoton('contorno')} no-underline`}>Practicar en Ultra</Link>
        </div>
      </div>
    )
  }
  return (
    <Partida
      key={intento.n}
      modo={modo}
      reto={reto}
      desafio={desafio}
      admision={admision}
      repeticion={intento.repeticion}
      alReiniciar={() => setIntento((i) => ({ n: i.n + 1 }))}
      alVer={() => setIntento((i) => ({ n: i.n + 1, repeticion: almacen.leer<Repeticion | undefined>('repeticion', undefined) }))}
    />
  )
}
