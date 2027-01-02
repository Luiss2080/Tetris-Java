/** Alacena: esmaltes para los ladrillos y sombreros para Tito, ganados con el pase. */
import { COLORES_DALTONISMO } from '../dibujo/colores'

export interface Esmalte {
  id: string
  nombre: string
  nivel: number
  /** Siete piezas y el escombro; sin colores usa los del tema. */
  colores?: string[]
}

export interface Sombrero {
  id: 'casco' | 'gorra' | 'chef' | 'corona' | 'flor'
  nombre: string
  nivel: number
}

export const ESMALTES: Esmalte[] = [
  { id: 'fabrica', nombre: 'De fábrica', nivel: 1 },
  { id: 'terracota', nombre: 'Terracota', nivel: 3, colores: ['#c8553d', '#d99a5b', '#8c4a32', '#e3b23c', '#a8632f', '#f0c987', '#b5462f', '#7a6a5e'] },
  { id: 'talavera', nombre: 'Azulejo', nivel: 5, colores: ['#1f6feb', '#36a2eb', '#1b998b', '#f4d35e', '#0d3b66', '#ee964b', '#5fbff9', '#6b7b8c'] },
  { id: 'jardin', nombre: 'Patio florido', nivel: 8, colores: ['#e5486f', '#66b032', '#9d4edd', '#00a896', '#ff9f1c', '#ffd23f', '#f15bb5', '#7c7f65'] },
  { id: 'brasa', nombre: 'Brasa viva', nivel: 11, colores: ['#ff3d00', '#ff6d00', '#ff9100', '#ffab00', '#ffd600', '#dd2c00', '#ff5252', '#6d4c41'] },
]

export const SOMBREROS: Sombrero[] = [
  { id: 'casco', nombre: 'Casco de obra', nivel: 1 },
  { id: 'gorra', nombre: 'Gorra de cuadrilla', nivel: 2 },
  { id: 'chef', nombre: 'Gorro de panadero', nivel: 4 },
  { id: 'flor', nombre: 'Flor de patio', nivel: 7 },
  { id: 'corona', nombre: 'Corona de cumbrera', nivel: 10 },
]

export const abierto = (cosmetico: { nivel: number }, nivel: number): boolean => nivel >= cosmetico.nivel

/** Colores a usar: la paleta para daltonismo manda sobre el esmalte. */
export const coloresDe = (id: string, daltonismo = false): string[] | undefined =>
  daltonismo ? COLORES_DALTONISMO : ESMALTES.find((e) => e.id === id)?.colores
