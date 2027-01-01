/** Teclado y botones táctiles con demora y repetición configurables. */
import { useCallback, useEffect, useRef } from 'react'
import type { Ajustes, Orden } from '../persistencia/ajustes'
import type { Sesion } from './sesion'

const REPETIBLES: Orden[] = ['izq', 'der', 'abajo']

interface Opciones {
  sesion: Sesion
  ajustes: Ajustes
  activo: boolean
  alOrden: (orden: 'pausa' | 'piloto' | 'pista') => void
}

export function useEntrada({ sesion, ajustes, activo, alOrden }: Opciones) {
  const pulsadas = useRef(new Map<Orden, number>())

  const pulsar = useCallback(
    (orden: Orden) => {
      if (orden === 'pausa' || orden === 'piloto' || orden === 'pista') return alOrden(orden)
      if (!activo) return
      sesion.accion(orden)
      if (REPETIBLES.includes(orden)) pulsadas.current.set(orden, orden === 'abajo' ? ajustes.repeticion : ajustes.demora)
    },
    [sesion, ajustes, activo, alOrden],
  )

  const soltar = useCallback((orden: Orden) => void pulsadas.current.delete(orden), [])

  /** Se llama en cada paso del reloj. */
  const repetir = useCallback(
    (ms: number) => {
      for (const [orden, falta] of pulsadas.current) {
        let resta = falta - ms
        if (resta <= 0) {
          sesion.accion(orden as 'izq' | 'der' | 'abajo')
          resta += Math.max(ajustes.repeticion, 16)
        }
        pulsadas.current.set(orden, resta)
      }
    },
    [sesion, ajustes],
  )

  useEffect(() => {
    if (!activo) pulsadas.current.clear()
  }, [activo])

  useEffect(() => {
    const ordenDe = (codigo: string) => (Object.keys(ajustes.controles) as Orden[]).find((o) => ajustes.controles[o] === codigo)
    const baja = (e: KeyboardEvent) => {
      const orden = ordenDe(e.code)
      if (!orden || e.ctrlKey || e.metaKey || e.altKey) return
      // En pausa las teclas quedan libres para moverse por los botones.
      if (!activo && orden !== 'pausa') return
      e.preventDefault()
      if (!e.repeat) pulsar(orden)
    }
    const sube = (e: KeyboardEvent) => {
      const orden = ordenDe(e.code)
      if (orden) soltar(orden)
    }
    const limpiar = () => pulsadas.current.clear()
    window.addEventListener('keydown', baja)
    window.addEventListener('keyup', sube)
    window.addEventListener('blur', limpiar)
    return () => {
      window.removeEventListener('keydown', baja)
      window.removeEventListener('keyup', sube)
      window.removeEventListener('blur', limpiar)
    }
  }, [ajustes, activo, pulsar, soltar])

  return { pulsar, soltar, repetir }
}
