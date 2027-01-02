/** Colores propios de las siete piezas (y del escombro), en el orden I J L O S T Z. */
import type { Tema } from '../persistencia/ajustes'

export const COLORES: Record<Tema, string[]> = {
  horno: ['#ef5b3c', '#a3c14a', '#b79cf0', '#17b5a3', '#6c7ef2', '#f5b83d', '#f27aa8', '#7d7284'],
  cal: ['#d9482b', '#6f9a1f', '#8a63d2', '#0e8f82', '#3f55cf', '#d08a00', '#d6487f', '#8f8579'],
  noche: ['#ff7a59', '#c3e55c', '#cbb2ff', '#2ee6cf', '#8c9bff', '#ffd05a', '#ff93bd', '#5f6b80'],
  azulejo: ['#ff6b6b', '#9be15d', '#b28dff', '#43d9ff', '#4c7dff', '#ffd166', '#ff8fc7', '#6c7f9c'],
  jardin: ['#f4734c', '#8fd14f', '#c59bf2', '#3ecfa6', '#5b9bf0', '#f2c14e', '#ef7fa9', '#6f7d6a'],
}

/** Paleta distinguible con daltonismo (Okabe-Ito); sustituye al tema y al esmalte. */
export const COLORES_DALTONISMO = ['#e69f00', '#f0e442', '#cc79a7', '#56b4e9', '#0072b2', '#d55e00', '#009e73', '#8a8a8a']
