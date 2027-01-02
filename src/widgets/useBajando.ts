/** Verdadero al principio de la página y mientras se baja: en el teléfono los botones flotantes se apartan. */
import { useEffect, useState } from 'react'

/** Arriba del todo están los botones principales; solo importa si la página da para desplazarse. */
const enPortada = () => window.scrollY <= 160 && document.documentElement.scrollHeight > window.innerHeight + 240

export function useBajando(): boolean {
  const [bajando, setBajando] = useState(false)
  const [arriba, setArriba] = useState(true)
  useEffect(() => {
    let antes = window.scrollY
    const mirar = () => {
      const ahora = window.scrollY
      setArriba(enPortada())
      // La franja de la cabecera al encogerse mueve la página unos píxeles: subir cuenta desde 48.
      if (ahora - antes < 8 && antes - ahora < 48) return
      setBajando(ahora > antes && ahora > 160)
      antes = ahora
    }
    const alCambiar = new ResizeObserver(() => setArriba(enPortada()))
    alCambiar.observe(document.body)
    window.addEventListener('scroll', mirar, { passive: true })
    return () => {
      alCambiar.disconnect()
      window.removeEventListener('scroll', mirar)
    }
  }, [])
  return bajando || arriba
}
