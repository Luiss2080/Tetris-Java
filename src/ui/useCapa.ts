/** Capas abiertas: Escape cierra solo la de encima y el foco queda atrapado en ella. */
import { useEffect, useRef, type RefObject } from 'react'

const pila: symbol[] = []
const ENFOCABLES = 'button:not([disabled]), a[href], input, select, textarea'

export function useCapa(caja: RefObject<HTMLElement | null>, abierta: boolean, alCerrar: () => void, { atrapar = true, bloquear = false } = {}) {
  const cerrar = useRef(alCerrar)
  useEffect(() => {
    cerrar.current = alCerrar
  })

  useEffect(() => {
    if (!abierta) return
    const id = Symbol()
    pila.push(id)
    const previo = document.activeElement as HTMLElement | null
    const enfocables = () => [...(caja.current?.querySelectorAll<HTMLElement>(ENFOCABLES) ?? [])].filter((e) => e.offsetParent !== null)
    if (atrapar) (caja.current?.querySelector<HTMLElement>('[data-foco]') ?? enfocables()[0])?.focus({ preventScroll: true })
    if (bloquear) document.body.style.overflow = 'hidden'
    const tecla = (e: KeyboardEvent) => {
      if (pila.at(-1) !== id) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        cerrar.current()
      }
      if (e.key !== 'Tab' || !atrapar) return
      const lista = enfocables()
      const i = lista.indexOf(document.activeElement as HTMLElement)
      e.preventDefault()
      lista[(i + (e.shiftKey ? -1 : 1) + lista.length) % lista.length]?.focus()
    }
    window.addEventListener('keydown', tecla)
    return () => {
      window.removeEventListener('keydown', tecla)
      pila.splice(pila.indexOf(id), 1)
      if (bloquear) document.body.style.overflow = ''
      if (atrapar) previo?.focus({ preventScroll: true })
    }
  }, [abierta, atrapar, bloquear, caja])
}
