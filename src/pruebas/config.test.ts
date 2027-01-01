import { describe, expect, it } from 'vitest'
import { enlaceWhatsApp, leerContacto } from '../sitio/config'

describe('contacto y redes', () => {
  it('sin variables no muestra nada', () => {
    expect(leerContacto({})).toEqual({ whatsapp: null, correo: null, redes: [] })
  })

  it('solo publica las redes con enlace https', () => {
    const c = leerContacto({ VITE_RED_TIKTOK: 'https://tiktok.com/@prueba', VITE_RED_X: 'javascript:alert(1)', VITE_RED_FACEBOOK: 'http://x.test' })
    expect(c.redes.map((r) => r.id)).toEqual(['tiktok'])
  })

  it('normaliza el número y crea el enlace con el mensaje codificado', () => {
    const c = leerContacto({ VITE_WHATSAPP: '+000 0000-0000' })
    expect(c.whatsapp).toBe('00000000000')
    expect(c.redes[0].id).toBe('whatsapp')
    expect(enlaceWhatsApp(c.whatsapp!, ' hola Tito ')).toBe('https://wa.me/00000000000?text=hola%20Tito')
  })

  it('rechaza números y correos mal formados', () => {
    const c = leerContacto({ VITE_WHATSAPP: 'abc', VITE_CORREO: 'sin-arroba' })
    expect([c.whatsapp, c.correo]).toEqual([null, null])
  })
})
