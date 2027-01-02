/** Niveles que el equipo añade desde el panel. Sin servidor, la lista queda vacía. */
import { useEffect, useState } from 'react'
import { api } from '../api/cliente'
import type { ObraPublica } from '../compartido/panel'
import type { Nivel } from './campania'

export const comoNivel = (o: ObraPublica): Nivel => ({ ...o, id: `x${o.id}`, capitulo: 'encargos' })

export function useEspeciales(): { niveles: Nivel[]; cargando: boolean; error: boolean; reintentar: () => void } {
  const [estado, setEstado] = useState({ niveles: [] as Nivel[], cargando: true, error: false })
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    api<{ obras: ObraPublica[] }>('GET', '/api/obras')
      .then((r) => setEstado({ niveles: r.obras.map(comoNivel), cargando: false, error: false }))
      .catch(() => setEstado({ niveles: [], cargando: false, error: true }))
  }, [intento])
  return { ...estado, reintentar: () => { setEstado((e) => ({ ...e, cargando: true })); setIntento((i) => i + 1) } }
}
