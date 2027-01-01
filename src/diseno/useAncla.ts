/** Al cambiar de página sube arriba; con «#seccion» baja hasta ella. */
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function useAncla() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const destino = hash && document.getElementById(hash.slice(1))
    if (destino) destino.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])
}
