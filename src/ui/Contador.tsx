/** Número que cuenta hasta su valor al verse. */
import { useEffect, useState } from 'react'
import { numero } from '../componentes/formato'
import { useEnVista } from './useEnVista'

export function Contador({ hasta }: { hasta: number }) {
  const { ref, visto } = useEnVista<HTMLSpanElement>()
  const [valor, setValor] = useState(0)

  useEffect(() => {
    if (!visto) return
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const inicio = performance.now()
    let cuadro = requestAnimationFrame(function paso(t) {
      const avance = quieto ? 1 : Math.min(1, Math.max(0, (t - inicio) / 900))
      setValor(Math.round(hasta * avance))
      if (avance < 1) cuadro = requestAnimationFrame(paso)
    })
    return () => cancelAnimationFrame(cuadro)
  }, [visto, hasta])

  return <span ref={ref} className="tabular-nums">{numero(valor)}</span>
}
