import { createContext, useContext } from 'react'
import type { Ajustes } from '../persistencia/ajustes'
import { almacenLocal, type Almacen } from '../persistencia/almacen'

export interface Estado {
  ajustes: Ajustes
  cambiar: (parcial: Partial<Ajustes>) => void
  almacen: Almacen
}

export const ContextoAjustes = createContext<Estado | null>(null)

export function useAjustes(): Estado {
  const estado = useContext(ContextoAjustes)
  if (!estado) throw new Error('Falta ProveedorAjustes')
  return estado
}

export { almacenLocal }
