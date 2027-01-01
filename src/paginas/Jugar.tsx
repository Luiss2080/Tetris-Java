import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useAjustes } from '../estado/contexto'
import { MODOS, type Modo } from '../motor/modos'
import type { Repeticion } from '../motor/repeticion'
import { Partida } from './Partida'

export function Jugar() {
  const { modo = '' } = useParams()
  const { almacen } = useAjustes()
  const [intento, setIntento] = useState<{ n: number; repeticion?: Repeticion }>({ n: 0 })

  if (!(modo in MODOS)) return <Navigate to="/" replace />
  return (
    <Partida
      key={`${modo}-${intento.n}`}
      modo={modo as Modo}
      repeticion={intento.repeticion}
      alReiniciar={() => setIntento((i) => ({ n: i.n + 1 }))}
      alVer={() => setIntento((i) => ({ n: i.n + 1, repeticion: almacen.leer<Repeticion | undefined>('repeticion', undefined) }))}
    />
  )
}
