/** Juega un nivel de campaña. Los bloqueados o inexistentes vuelven al mapa. */
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Cargando } from '../../arte/Cargando'
import { useAjustes } from '../../estado/contexto'
import type { Repeticion } from '../../motor/repeticion'
import { desbloqueado, leerCampania, NIVELES, type Nivel } from '../../taller/campania'
import { useEspeciales } from '../../taller/useEspeciales'
import { Partida } from '../Partida'

export function NivelJuego() {
  const { id = '' } = useParams()
  const { almacen } = useAjustes()
  const especiales = useEspeciales()
  const nivel = [...NIVELES, ...especiales.niveles].find((n) => n.id === id)
  if (!nivel && especiales.cargando) return <Cargando texto="Preparando el nivel…" className="min-h-[60dvh]" />
  if (!nivel || !desbloqueado(nivel, leerCampania(almacen))) return <Navigate to="/campana" replace />
  return <Mesa key={nivel.id} nivel={nivel} />
}

function Mesa({ nivel }: { nivel: Nivel }) {
  const { almacen } = useAjustes()
  const navegar = useNavigate()
  const [intento, setIntento] = useState<{ n: number; repeticion?: Repeticion }>({ n: 0 })
  return (
    <Partida
      key={intento.n}
      modo="maraton"
      nivel={nivel}
      admision={{ aviso: '', cargando: false }}
      repeticion={intento.repeticion}
      alReiniciar={() => setIntento((i) => ({ n: i.n + 1 }))}
      alVer={() => setIntento((i) => ({ n: i.n + 1, repeticion: almacen.leer<Repeticion | undefined>('repeticion', undefined) }))}
      alSeguir={(siguiente) => navegar(`/obra/${siguiente}`)}
    />
  )
}
