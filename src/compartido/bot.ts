/** Bot que juega solo con pulsaciones válidas: sirve a las pruebas y a los datos de demostración. */
import { Sesion } from '../juego/sesion'
import { decidir } from '../ia/niveles'
import { siguienteAccion } from '../ia/piloto'
import { crearAzar } from '../motor/aleatorio'
import { ajustesClasificados, type ModoClasificado } from './reglas'
import { envioDe, type Envio } from './verificar'

export interface OpcionesBot {
  /** Piezas bien colocadas antes de rendirse y apilar sin pensar. */
  piezas?: number
  /** Pasos entre pulsaciones. */
  ritmo?: number
}

export function jugarBot(modo: ModoClasificado, semilla: number, { piezas = 60, ritmo = 6 }: OpcionesBot = {}): Envio {
  const sesion = new Sesion(modo, { ...ajustesClasificados(), nota: false }, undefined, semilla)
  const { partida } = sesion
  const azar = crearAzar(semilla ^ 0x5eed)
  let pieza = -1
  let meta = decidir(partida.juego, 'oficial', azar)
  let intentos = 0
  while (!sesion.terminada) {
    if (partida.paso % ritmo === 0) {
      if (pieza !== partida.piezas) {
        pieza = partida.piezas
        intentos = 0
        meta = partida.piezas < piezas ? decidir(partida.juego, 'maestro', azar) : null
      }
      sesion.accion(meta && ++intentos < 16 ? siguienteAccion(partida, meta) : 'caida')
    }
    sesion.paso()
    sesion.recoger()
  }
  return envioDe(partida.paso, partida.grabacion)
}
