/** Verdadero cuando la página bajó lo suficiente para compactar la cabecera. */
import { useSyncExternalStore } from 'react'

const suscribir = (aviso: () => void) => {
  window.addEventListener('scroll', aviso, { passive: true })
  return () => window.removeEventListener('scroll', aviso)
}

export const useDesplazado = (limite = 60): boolean => useSyncExternalStore(suscribir, () => window.scrollY > limite)
