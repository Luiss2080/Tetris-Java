/** Avisa el inicio de una partida clasificada y envía sus jugadas al terminar. */
import { useCallback, useRef, useState } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { envioDe } from '../compartido/verificar'
import type { Boleto } from './useBoleto'
import type { Sesion } from './sesion'

export function useEnvioPartida(boleto: Boleto | undefined) {
  const inicio = useRef<Promise<unknown> | null>(null)
  const [nota, setNota] = useState('')

  const empezar = useCallback(() => {
    if (!boleto || inicio.current) return
    inicio.current = api('POST', `/api/partidas/${boleto.id}/empezar`)
    inicio.current.catch((e) => setNota(`No clasifica: ${mensajeDe(e)}`))
  }, [boleto])

  const enviar = async (sesion: Sesion) => {
    if (!boleto || sesion.usoPiloto) return
    const { paso, grabacion, juego } = sesion.partida
    if (!juego.puntuacion && !juego.lineas) return
    setNota('Comprobando tu muro…')
    try {
      await inicio.current
      const r = await api<{ puesto: number | null }>('POST', `/api/partidas/${boleto.id}`, envioDe(paso, grabacion))
      setNota(r.puesto ? `Marca comprobada. Vas en el puesto ${r.puesto}.` : 'Marca comprobada. En esta tabla solo cuentan las victorias.')
    } catch (e) {
      setNota(`No se pudo clasificar: ${mensajeDe(e)}`)
    }
  }

  return { nota, empezar, enviar }
}
