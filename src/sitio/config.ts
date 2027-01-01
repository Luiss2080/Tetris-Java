/** Contacto y redes desde variables de entorno. Lo que no esté configurado no se muestra. */
export type IdRed = 'tiktok' | 'whatsapp' | 'instagram' | 'facebook' | 'x'

export type Entorno = Partial<Record<string, string>>

export interface Red {
  id: IdRed
  nombre: string
  url: string
}

export interface Contacto {
  whatsapp: string | null
  correo: string | null
  redes: Red[]
}

const limpio = (v: string | undefined): string => v?.trim() ?? ''

function enlaceSeguro(v: string | undefined): string | null {
  try {
    const url = new URL(limpio(v))
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export function leerContacto(env: Entorno): Contacto {
  const digitos = limpio(env.VITE_WHATSAPP).replace(/[\s+()-]/g, '')
  const whatsapp = /^\d{8,15}$/.test(digitos) ? digitos : null
  const correo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio(env.VITE_CORREO)) ? limpio(env.VITE_CORREO) : null
  const posibles: [IdRed, string, string | null][] = [
    ['tiktok', 'TikTok', enlaceSeguro(env.VITE_RED_TIKTOK)],
    ['whatsapp', 'WhatsApp', whatsapp ? `https://wa.me/${whatsapp}` : null],
    ['instagram', 'Instagram', enlaceSeguro(env.VITE_RED_INSTAGRAM)],
    ['facebook', 'Facebook', enlaceSeguro(env.VITE_RED_FACEBOOK)],
    ['x', 'X', enlaceSeguro(env.VITE_RED_X)],
  ]
  return { whatsapp, correo, redes: posibles.flatMap(([id, nombre, url]) => (url ? [{ id, nombre, url }] : [])) }
}

export const enlaceWhatsApp = (numero: string, mensaje: string): string =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensaje.trim())}`

export const CONTACTO = leerContacto(import.meta.env as unknown as Entorno)
