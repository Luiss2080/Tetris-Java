/** El maestro de obra: explica la pista y califica cada colocación. */
import type { Pieza } from '../motor/piezas'
import { apoyar, copiar, estampar, limpiarFilas, type Rejilla } from '../motor/tablero'
import { ordenar, type Movimiento } from './buscar'
import { analizar, PESOS_FINOS, type Analisis } from './evaluar'

export function analizarMovimiento(g: Rejilla, m: Movimiento): Analisis {
  const rejilla = copiar(g)
  estampar(rejilla, apoyar(rejilla, { tipo: m.tipo, x: m.x, y: 0, rot: m.rot }))
  const lineas = limpiarFilas(rejilla).length
  return analizar(rejilla, lineas)
}

export interface Veredicto {
  nota: number
  texto: string
}

const FRASES: [number, string][] = [
  [90, 'Asiento perfecto'],
  [70, 'Buena junta'],
  [40, 'Pasable, se puede enderezar'],
  [0, 'Esa pared queda chueca'],
]

/** Nota de 0 a 100 según el puesto de la colocación entre todas las posibles. */
export function calificar(antes: Rejilla, puesta: Pieza): Veredicto {
  const despues = copiar(antes)
  estampar(despues, puesta)
  const clave = JSON.stringify(despues)
  const lista = ordenar(antes, puesta.tipo, { pesos: PESOS_FINOS })
  const puesto = lista.findIndex((m) => {
    const prueba = copiar(antes)
    estampar(prueba, { tipo: m.tipo, x: m.x, y: m.y, rot: m.rot })
    return JSON.stringify(prueba) === clave
  })
  const mejor = lista[0]?.puntuacion ?? 0
  const peor = lista.at(-1)?.puntuacion ?? 0
  const valor = puesto < 0 ? peor : lista[puesto].puntuacion
  const nota = mejor === peor ? 100 : Math.round(((valor - peor) / (mejor - peor)) * 100)
  return { nota, texto: (FRASES.find(([min]) => nota >= min) as [number, string])[1] }
}
