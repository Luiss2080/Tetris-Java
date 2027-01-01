import { createContext, useContext } from 'react'
import type { Resumen } from '../compartido/panel'

export interface EstadoPanel extends Resumen {
  /** Vuelve a pedir contadores y avisos tras un cambio. */
  refrescar: () => void
}

export const ContextoPanel = createContext<EstadoPanel | null>(null)

export function usePanel(): EstadoPanel {
  const estado = useContext(ContextoPanel)
  if (!estado) throw new Error('Falta el contexto del panel')
  return estado
}
