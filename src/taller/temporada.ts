/** Temporada de obra: pase gratuito que avanza con la experiencia ganada jugando. */
import type { Almacen } from '../persistencia/almacen'

export const XP_POR_NIVEL = 300
export const NIVEL_MAXIMO = 12

/** La temporada dura un trimestre natural. */
export function temporadaDe(fecha: Date): { id: string; nombre: string; fin: Date } {
  const trimestre = Math.floor(fecha.getMonth() / 3)
  const nombres = ['Obra gruesa', 'Revoque y teja', 'Horno encendido', 'Fiesta de la cumbrera']
  const fin = new Date(fecha.getFullYear(), trimestre * 3 + 3, 0)
  return { id: `${fecha.getFullYear()}-T${trimestre + 1}`, nombre: nombres[trimestre], fin }
}

export const diasRestantes = (hoy: Date): number =>
  Math.max(0, Math.round((temporadaDe(hoy).fin.getTime() - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime()) / 86_400_000))

export interface Partidilla {
  lineas: number
  puntos: number
  cuartetos: number
}

export const xpDePartida = (p: Partidilla): number => p.lineas * 10 + p.cuartetos * 40 + Math.floor(p.puntos / 100)

export const nivelDe = (xp: number): number => Math.min(NIVEL_MAXIMO, Math.floor(xp / XP_POR_NIVEL) + 1)

export function leerXp(a: Almacen, fecha = new Date()): number {
  const g = a.leer<{ id: string; xp: number }>('temporada', { id: '', xp: 0 })
  return g.id === temporadaDe(fecha).id ? g.xp : 0
}

export function sumarXp(a: Almacen, xp: number, fecha = new Date()): { antes: number; ahora: number } {
  const previo = leerXp(a, fecha)
  const total = previo + Math.max(0, Math.round(xp))
  a.guardar('temporada', { id: temporadaDe(fecha).id, xp: total })
  return { antes: nivelDe(previo), ahora: nivelDe(total) }
}
