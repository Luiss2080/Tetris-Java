/** Campaña: tres capítulos de niveles que se abren en orden, con dificultad y estrellas. */
import type { Obra } from '../motor/partida'
import type { Almacen } from '../persistencia/almacen'

export const DIFICULTADES = {
  tranquilo: { nombre: 'Tranquilo', detalle: 'Caída más lenta y un 40 % más de tiempo.', gravedad: -2, tiempo: 1.4 },
  normal: { nombre: 'Normal', detalle: 'El ritmo pensado para cada nivel.', gravedad: 0, tiempo: 1 },
  exigente: { nombre: 'Exigente', detalle: 'Caída rápida y un 20 % menos de tiempo.', gravedad: 3, tiempo: 0.8 },
} as const
export type Dificultad = keyof typeof DIFICULTADES

export const CAPITULOS = [
  { id: 'cimientos', nombre: 'Cimientos', lema: 'Aprende a asentar las primeras hiladas.' },
  { id: 'muros', nombre: 'Muros', lema: 'Levanta deprisa y repara lo que otros dejaron.' },
  { id: 'cumbrera', nombre: 'Cumbrera', lema: 'Lo más alto de la obra: para albañiles hechos.' },
  { id: 'encargos', nombre: 'Encargos especiales', lema: 'Niveles que añade el equipo de Hornada.' },
] as const
export type Capitulo = (typeof CAPITULOS)[number]['id']

export interface Nivel {
  id: string
  capitulo: Capitulo
  nombre: string
  tipo: Obra['tipo']
  valor: number
  segundos: number
  gravedad: number
  escombro: number
}

const n = (id: string, capitulo: Capitulo, nombre: string, tipo: Obra['tipo'], valor: number, segundos: number, gravedad: number, escombro = 0): Nivel =>
  ({ id, capitulo, nombre, tipo, valor, segundos, gravedad, escombro })

export const NIVELES: Nivel[] = [
  n('c1', 'cimientos', 'La primera hilada', 'lineas', 3, 120, 1),
  n('c2', 'cimientos', 'Nivel y plomada', 'lineas', 8, 150, 2),
  n('c3', 'cimientos', 'Jornal completo', 'puntos', 1500, 180, 2),
  n('c4', 'cimientos', 'Pared heredada', 'lineas', 8, 150, 3, 3),
  n('m1', 'muros', 'Antes del mediodía', 'lineas', 15, 150, 4),
  n('m2', 'muros', 'Hornada doble', 'cuartetos', 2, 210, 3),
  n('m3', 'muros', 'Demolición', 'lineas', 12, 150, 4, 6),
  n('m4', 'muros', 'Pago por obra', 'puntos', 4000, 210, 5),
  n('u1', 'cumbrera', 'Viento en altura', 'lineas', 20, 150, 7),
  n('u2', 'cumbrera', 'Herencia pesada', 'lineas', 15, 180, 6, 9),
  n('u3', 'cumbrera', 'Cuatro hornadas', 'cuartetos', 4, 300, 5),
  n('u4', 'cumbrera', 'La cumbrera', 'puntos', 8000, 300, 8, 3),
]

export type Estrellas = Record<string, number>

export const leerCampania = (a: Almacen): Estrellas => a.leer<Estrellas>('campania', {})

/** El primero está abierto; cada uno se abre al superar el anterior. Los especiales, siempre. */
export function desbloqueado(nivel: Nivel, hechas: Estrellas): boolean {
  const i = NIVELES.findIndex((x) => x.id === nivel.id)
  return i <= 0 || Boolean(hechas[NIVELES[i - 1].id])
}

export const siguienteDe = (id: string): Nivel | undefined => {
  const i = NIVELES.findIndex((x) => x.id === id)
  return i < 0 ? undefined : NIVELES[i + 1]
}

export function obraDe(nivel: Nivel, dificultad: Dificultad): { obra: Obra; nivelInicial: number } {
  const d = DIFICULTADES[dificultad]
  return {
    obra: { tipo: nivel.tipo, valor: nivel.valor, limiteMs: Math.round(nivel.segundos * d.tiempo) * 1000, escombro: nivel.escombro },
    nivelInicial: Math.max(1, nivel.gravedad + d.gravedad),
  }
}

/** Tres estrellas usando hasta el 60 % del tiempo; dos hasta el 80 %. */
export function estrellasDe(ganada: boolean, tiempoMs: number, limiteMs: number): number {
  if (!ganada) return 0
  const usado = tiempoMs / limiteMs
  return usado <= 0.6 ? 3 : usado <= 0.8 ? 2 : 1
}

const META: Record<Obra['tipo'], [string, string]> = {
  lineas: ['hilada', 'hiladas'],
  puntos: ['punto', 'puntos'],
  cuartetos: ['hornada completa', 'hornadas completas'],
}

export const textoMeta = (tipo: Obra['tipo'], valor: number): string => `${valor.toLocaleString('es-BO')} ${META[tipo][valor === 1 ? 0 : 1]}`

/** Guarda la mejor marca de estrellas y devuelve el total acumulado. */
export function anotarNivel(a: Almacen, id: string, estrellas: number): number {
  const hechas = leerCampania(a)
  if (estrellas > (hechas[id] ?? 0)) a.guardar('campania', { ...hechas, [id]: estrellas })
  return Object.values(leerCampania(a)).reduce((s, e) => s + e, 0)
}
