import { createContext, useContext } from 'react'
import type { Usuario } from '../compartido/cuentas'

export interface EstadoCuenta {
  /** undefined mientras se pregunta al servidor; null sin sesión. */
  usuario: Usuario | null | undefined
  /** Guarda el usuario que acaba de entrar o registrarse. */
  entrar: (u: Usuario) => void
  salir: () => Promise<void>
  /** Olvida la sesión sin llamar al servidor (cuenta borrada o vencida). */
  olvidar: () => void
  sincronizar: () => Promise<void>
}

export const ContextoCuenta = createContext<EstadoCuenta | null>(null)

export function useCuenta(): EstadoCuenta {
  const estado = useContext(ContextoCuenta)
  if (!estado) throw new Error('Falta ProveedorCuenta')
  return estado
}
