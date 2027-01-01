/** Colores propios de las siete piezas (y del escombro), en el orden I J L O S T Z. */
import type { Tema } from '../persistencia/ajustes'

export const COLORES: Record<Tema, string[]> = {
  horno: ['#ef5b3c', '#a3c14a', '#b79cf0', '#17b5a3', '#6c7ef2', '#f5b83d', '#f27aa8', '#7d7284'],
  cal: ['#d9482b', '#6f9a1f', '#8a63d2', '#0e8f82', '#3f55cf', '#d08a00', '#d6487f', '#8f8579'],
  noche: ['#ff7a59', '#c3e55c', '#cbb2ff', '#2ee6cf', '#8c9bff', '#ffd05a', '#ff93bd', '#5f6b80'],
}
