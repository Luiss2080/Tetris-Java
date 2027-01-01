/** Avisa cuando un elemento entra en pantalla; a los 2,5 s se da por visto para que nada quede oculto. */
import { useEffect, useRef, useState } from 'react'

export function useEnVista<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [visto, setVisto] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (visto || !ref.current) return
    const observador = new IntersectionObserver(([e]) => e.isIntersecting && setVisto(true), { rootMargin: '0px 0px -10% 0px' })
    observador.observe(ref.current)
    const respaldo = setTimeout(() => setVisto(true), 2500)
    return () => {
      observador.disconnect()
      clearTimeout(respaldo)
    }
  }, [visto])

  return { ref, visto }
}
