/** Niveles del piloto: cuánto mira y cuánto se equivoca. */
import type { Juego } from '../motor/juego'
import type { Azar } from '../motor/aleatorio'
import { mejorMovimiento, ordenar, type Movimiento } from './buscar'
import { PESOS_CLASICOS, PESOS_FINOS, type Pesos } from './evaluar'

export type NivelIA = 'aprendiz' | 'oficial' | 'maestro' | 'arquitecto'

interface Perfil {
  nombre: string
  detalle: string
  pesos: Pesos
  mira: number
  despiste: number
  usaReserva: boolean
}

export const NIVELES_IA: Record<NivelIA, Perfil> = {
  aprendiz: { nombre: 'Aprendiz', detalle: 'Se despista a menudo.', pesos: PESOS_CLASICOS, mira: 0, despiste: 0.35, usaReserva: false },
  oficial: { nombre: 'Oficial', detalle: 'La heurística original: una pieza a la vez.', pesos: PESOS_CLASICOS, mira: 0, despiste: 0, usaReserva: false },
  maestro: { nombre: 'Maestro', detalle: 'Piensa también en la pieza siguiente.', pesos: PESOS_FINOS, mira: 1, despiste: 0, usaReserva: false },
  arquitecto: { nombre: 'Arquitecto', detalle: 'Mira dos piezas y usa la reserva.', pesos: PESOS_FINOS, mira: 2, despiste: 0, usaReserva: true },
}

export function decidir(juego: Juego, nivel: NivelIA, azar: Azar = Math.random): Movimiento | null {
  const p = NIVELES_IA[nivel]
  const opciones = { pesos: p.pesos, siguientes: juego.cola.slice(0, p.mira), haz: 6 }
  const { rejilla, actual } = juego
  if (p.despiste && azar() < p.despiste) {
    const lista = ordenar(rejilla, actual.tipo, opciones).slice(0, 6)
    return lista[Math.floor(azar() * lista.length)] ?? null
  }
  const directa = mejorMovimiento(rejilla, actual.tipo, opciones)
  if (!p.usaReserva || !juego.puedeReservar) return directa
  const otra = juego.reserva ?? juego.cola[0]
  const siguientes = juego.cola.slice(juego.reserva ? 0 : 1).slice(0, p.mira)
  const guardada = mejorMovimiento(rejilla, otra, { ...opciones, siguientes })
  if (guardada && (!directa || guardada.puntuacion > directa.puntuacion)) return { ...guardada, reserva: true }
  return directa
}
