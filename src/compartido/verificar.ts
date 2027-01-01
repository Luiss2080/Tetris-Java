/** Reproduce con el motor una partida enviada y calcula su resultado real. */
import { Sesion } from '../juego/sesion'
import type { Accion } from '../motor/partida'
import { PASO_MS } from '../motor/partida'
import { ajustesClasificados, type ModoClasificado } from './reglas'

/** Dos horas de juego. */
export const MAX_PASOS = 60 * 60 * 60 * 2
export const MAX_ACCIONES = 100_000
/** Ni la repetición de tecla más rápida llega a esto en un solo paso. */
const MAX_POR_PASO = 12

const PERMITIDAS = new Set(['izq', 'der', 'abajo', 'rotar', 'rotarInv', 'caida', 'reserva'])

export interface Envio {
  pasos: number
  acciones: [number, Accion][]
}

export interface Resultado {
  puntos: number
  lineas: number
  piezas: number
  tiempoMs: number
  nivel: number
  ganada: boolean
  cuartetos: number
  mejorCombo: number
  reservas: number
}

export class EnvioInvalido extends Error {}

const entero = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max

/** Comprueba la forma de lo que llega de fuera antes de tocar el motor. */
export function leerEnvio(crudo: unknown): Envio {
  const { pasos, acciones } = (crudo ?? {}) as Partial<Envio>
  if (!entero(pasos, MAX_PASOS) || !Array.isArray(acciones)) throw new EnvioInvalido('Formato de partida no válido.')
  if (acciones.length > Math.min(MAX_ACCIONES, pasos + 200)) throw new EnvioInvalido('Demasiadas jugadas para su duración.')
  let previo = 0
  let seguidas = 0
  for (const par of acciones as unknown[]) {
    if (!Array.isArray(par) || par.length !== 2 || !entero(par[0], pasos) || !PERMITIDAS.has(par[1] as string))
      throw new EnvioInvalido('Hay una jugada no permitida.')
    if (par[0] < previo) throw new EnvioInvalido('Las jugadas están desordenadas.')
    seguidas = par[0] === previo ? seguidas + 1 : 1
    if (seguidas > MAX_POR_PASO) throw new EnvioInvalido('Demasiadas jugadas en un mismo instante.')
    previo = par[0]
  }
  return { pasos, acciones }
}

/** La partida debe haber terminado exactamente al agotar los pasos declarados. */
export function verificarPartida(modo: ModoClasificado, semilla: number, envio: Envio): Resultado {
  const sesion = new Sesion(modo, { ...ajustesClasificados(), nota: false }, undefined, semilla)
  let i = 0
  const aplicar = () => {
    while (i < envio.acciones.length && envio.acciones[i][0] <= sesion.partida.paso) sesion.accion(envio.acciones[i++][1])
  }
  while (!sesion.terminada && sesion.partida.paso < envio.pasos) {
    aplicar()
    sesion.paso()
    sesion.recoger()
  }
  aplicar()
  const { partida } = sesion
  if (!partida.fin) throw new EnvioInvalido('La partida no llegó a terminar.')
  if (partida.paso !== envio.pasos) throw new EnvioInvalido('La duración no coincide con la partida.')
  return {
    puntos: partida.juego.puntuacion,
    lineas: partida.juego.lineas,
    piezas: partida.piezas,
    tiempoMs: Math.round(partida.paso * PASO_MS),
    nivel: partida.nivel,
    ganada: partida.fin.ganada,
    cuartetos: partida.cuartetos,
    mejorCombo: partida.mejorCombo,
    reservas: sesion.reservas,
  }
}

/** Convierte la grabación de una sesión en el envío (el escombro lo vuelve a calcular el servidor). */
export const envioDe = (pasos: number, grabacion: [number, Accion][]): Envio => ({
  pasos,
  acciones: grabacion.filter(([, a]) => typeof a === 'string'),
})
