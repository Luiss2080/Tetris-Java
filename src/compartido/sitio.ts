/** Datos de contacto editables desde Ajustes y su validación. */
export const CAMPOS_SITIO = {
  VITE_RED_TIKTOK: 'TikTok',
  VITE_RED_INSTAGRAM: 'Instagram',
  VITE_RED_FACEBOOK: 'Facebook',
  VITE_RED_X: 'X',
  VITE_WHATSAPP: 'WhatsApp',
  VITE_CORREO: 'Correo de contacto',
} as const

export type CampoSitio = keyof typeof CAMPOS_SITIO

/** Devuelve el motivo del rechazo, o null. Vacío siempre vale: oculta ese dato. */
export function errorSitio(campo: CampoSitio, valor: string): string | null {
  if (!valor) return null
  if (valor.length > 255) return 'Es demasiado largo.'
  if (campo === 'VITE_WHATSAPP') return /^\+?[\d\s()-]{8,20}$/.test(valor) ? null : 'Escribe el número con código de país, solo dígitos.'
  if (campo === 'VITE_CORREO') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? null : 'Escribe un correo válido.'
  try {
    const url = new URL(valor)
    return url.protocol === 'https:' && url.hostname.includes('.') && !url.username ? null : 'El enlace debe empezar con https://'
  } catch {
    return 'El enlace debe empezar con https://'
  }
}
