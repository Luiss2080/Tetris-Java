import { createContext, useContext } from 'react'

/** Muestra un aviso breve; con `deshacer` ofrece volver atrás. */
export type Avisar = (texto: string, deshacer?: () => void) => void

export const ContextoAvisos = createContext<Avisar>(() => {})
export const useAvisar = (): Avisar => useContext(ContextoAvisos)
