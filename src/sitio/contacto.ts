/** Contacto vigente: lo guardado en Ajustes manda sobre el entorno de la web. */
import { useSyncExternalStore } from 'react'
import { api } from '../api/cliente'
import { CONTACTO, leerContacto, type Contacto, type Entorno } from './config'

let actual: Contacto = CONTACTO
let pedido = false
const oyentes = new Set<() => void>()

export function aplicarContacto(guardado: Entorno): void {
  actual = leerContacto({ ...(import.meta.env as unknown as Entorno), ...guardado })
  for (const avisar of oyentes) avisar()
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar)
  if (!pedido) {
    pedido = true
    api<{ contacto: Entorno }>('GET', '/api/sitio')
      .then((r) => aplicarContacto(r.contacto))
      .catch(() => {})
  }
  return () => {
    oyentes.delete(avisar)
  }
}

export const useContacto = (): Contacto => useSyncExternalStore(suscribir, () => actual)
