/** Conversación con memoria de sesión, «escribiendo…» y reinicio. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAjustes } from '../estado/contexto'
import { responder, SALUDO } from './conocimiento'
import { avanzar } from './guia'
import type { Mensaje, Respuesta } from './tipos'

const CLAVE = 'hornada:charla'
const ESPERA_MS = 600
const inicio = (): Mensaje[] => [{ id: 0, de: 'tito', ...SALUDO }]

function leer(): { mensajes: Mensaje[]; datos: string[] } {
  try {
    const guardado = sessionStorage.getItem(CLAVE)
    return guardado ? JSON.parse(guardado) : { mensajes: inicio(), datos: [] }
  } catch {
    return { mensajes: inicio(), datos: [] }
  }
}

export function useCharla() {
  const { ajustes, almacen } = useAjustes()
  const [charla, setCharla] = useState(leer)
  const [escribiendo, setEscribiendo] = useState(false)
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined)
  const datos = useRef(charla.datos)

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(charla))
    } catch {
      // Sin almacenamiento la conversación dura lo que la pestaña.
    }
  }, [charla])
  useEffect(() => () => clearTimeout(reloj.current), [])

  const decir = useCallback((de: Mensaje['de'], r: Respuesta) => {
    setCharla((c) => ({ datos: datos.current, mensajes: [...c.mensajes, { id: c.mensajes.length, de, ...r }] }))
  }, [])

  const enviar = useCallback(
    (etiqueta: string, valor = etiqueta) => {
      if (!valor.trim()) return
      decir('yo', { texto: etiqueta })
      let respuesta: Respuesta
      if (valor.startsWith('guia:')) {
        const avance = avanzar(valor, datos.current)
        datos.current = avance.datos
        respuesta = avance.respuesta
      } else respuesta = responder(valor, { ajustes, almacen })
      setEscribiendo(true)
      clearTimeout(reloj.current)
      reloj.current = setTimeout(() => {
        setEscribiendo(false)
        decir('tito', respuesta)
      }, ESPERA_MS)
    },
    [ajustes, almacen, decir],
  )

  const reiniciar = useCallback(() => {
    clearTimeout(reloj.current)
    datos.current = []
    setEscribiendo(false)
    setCharla({ mensajes: inicio(), datos: [] })
  }, [])

  return { mensajes: charla.mensajes, escribiendo, enviar, reiniciar }
}
