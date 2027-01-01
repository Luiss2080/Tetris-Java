/** Verdadero mientras se baja por la página: los botones flotantes se apartan en el teléfono. */
import { useEffect, useState } from 'react'

export function useBajando(): boolean {
  const [bajando, setBajando] = useState(false)
  useEffect(() => {
    let antes = window.scrollY
    const mirar = () => {
      const ahora = window.scrollY
      if (Math.abs(ahora - antes) < 8) return
      setBajando(ahora > antes && ahora > 160)
      antes = ahora
    }
    window.addEventListener('scroll', mirar, { passive: true })
    return () => window.removeEventListener('scroll', mirar)
  }, [])
  return bajando
}
