/** El juego solo, para ir dentro de un marco en otra web. */
import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { MODOS, type Modo } from '../../motor/modos'
import { Partida } from '../Partida'

const SIN_BOLETO = { boleto: null, cargando: false, aviso: '' }

export function MarcoJuego() {
  const { modo = '' } = useParams()
  const [consulta] = useSearchParams()
  const [n, setN] = useState(0)
  if (!(modo in MODOS)) return <Navigate to="/" replace />
  const nombre = consulta.get('de')?.slice(0, 40)
  return (
    <main>
      <p className="m-0 border-b border-borde bg-panel p-2 text-center font-titulo font-extrabold">
        {nombre || 'Hornada'} <a href="/" target="_blank" rel="noreferrer" className="text-xs text-maiz">juega en Hornada</a>
      </p>
      <Partida key={n} modo={modo as Modo} admision={SIN_BOLETO} alReiniciar={() => setN((x) => x + 1)} alVer={() => setN((x) => x + 1)} />
    </main>
  )
}
