/** Verdadero mientras se baja por la página: los botones flotantes se apartan en el teléfono. */
import { useEffect, useState } from 'react'

export function useBajando(): boolean {
  const [bajando, setBajando] = useState(false)
  useEffect(() => {
    let antes = window.scrollY
    const mirar = () => {
      const ahora = window.scrollY
      // La franja de la cabecera al encogerse mueve la página unos píxeles: subir cuenta desde 48.
      if (ahora - antes < 8 && antes - ahora < 48) return
      setBajando(ahora > antes && ahora > 160)
      antes = ahora
    }
    window.addEventListener('scroll', mirar, { passive: true })
    return () => window.removeEventListener('scroll', mirar)
  }, [])
  return bajando
}
