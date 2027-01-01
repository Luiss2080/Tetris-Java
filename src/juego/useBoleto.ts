/** Pide al servidor la semilla de una partida clasificada antes de montarla. */
import { useEffect, useState } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { ajustesFueraDeRegla, type Categoria } from '../compartido/reglas'
import { useCuenta } from '../cuenta/contexto'
import { useAjustes } from '../estado/contexto'

export interface Boleto {
  id: string
  semilla: number
}

export interface Admision {
  cargando: boolean
  boleto?: Boleto
  /** Por qué la partida clasifica o no. */
  aviso: string
}

export function useBoleto(categoria: Categoria | null, intento: string): Admision {
  const { usuario } = useCuenta()
  const { ajustes } = useAjustes()
  // El reto impone las reglas estándar; los demás modos respetan tus opciones y entonces no clasifican.
  const distintos = categoria !== 'reto' && ajustesFueraDeRegla(ajustes).length > 0
  const pedir = Boolean(categoria && usuario && !distintos)
  const clave = `${categoria}|${intento}|${usuario?.id ?? 0}`
  const [respuesta, setRespuesta] = useState<{ clave: string; boleto?: Boleto; error?: string }>({ clave: '' })

  useEffect(() => {
    if (!pedir) return
    let vigente = true
    api<Boleto>('POST', '/api/partidas', { categoria })
      .then((boleto) => vigente && setRespuesta({ clave, boleto }))
      .catch((e) => vigente && setRespuesta({ clave, error: mensajeDe(e) }))
    return () => {
      vigente = false
    }
  }, [pedir, categoria, clave])

  if (!categoria) return { cargando: false, aviso: '' }
  if (usuario === undefined) return { cargando: true, aviso: '' }
  if (!usuario) return { cargando: false, aviso: 'Sin cuenta: la marca queda solo en este navegador.' }
  if (distintos) return { cargando: false, aviso: 'No clasifica: tienes opciones de juego o la pista distintas de las estándar.' }
  if (respuesta.clave !== clave) return { cargando: true, aviso: '' }
  if (!respuesta.boleto) return { cargando: false, aviso: `No clasifica: ${respuesta.error}` }
  return { cargando: false, boleto: respuesta.boleto, aviso: 'Partida clasificada: sin piloto ni pista.' }
}
