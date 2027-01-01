/** Reglas de las partidas que entran en la clasificación. Las usan la web y el servidor. */
import type { Modo } from '../motor/modos'
import { AJUSTES_BASE, type Ajustes } from '../persistencia/ajustes'

export const MODOS_CLASIFICADOS = ['maraton', 'sprint', 'ultra', 'duelo'] as const
export type ModoClasificado = (typeof MODOS_CLASIFICADOS)[number]
/** Tabla de clasificación: un modo o el reto del día. */
export type Categoria = ModoClasificado | 'reto'

/** El reto diario se juega con las reglas de Ultra y la misma semilla para todos. */
export const MODO_RETO: ModoClasificado = 'ultra'
export const INTENTOS_RETO = 3

export const esClasificado = (m: string): m is ModoClasificado =>
  (MODOS_CLASIFICADOS as readonly string[]).includes(m)

export const categoriaValida = (c: string): c is Categoria => c === 'reto' || esClasificado(c)

export const modoDe = (c: Categoria): Modo => (c === 'reto' ? MODO_RETO : c)

/** Ajustes que cambian el juego y deben coincidir para clasificar. */
const DE_JUEGO = ['reparto', 'fijadoInmediato', 'nivelInicial', 'nivelIA', 'velocidadIA', 'ataques', 'pista'] as const

export function ajustesClasificados(base: Ajustes = AJUSTES_BASE): Ajustes {
  const estandar = Object.fromEntries(DE_JUEGO.map((c) => [c, AJUSTES_BASE[c]])) as Partial<Ajustes>
  return { ...base, ...estandar }
}

/** Devuelve los ajustes que impiden clasificar (vacío si todo es estándar). */
export const ajustesFueraDeRegla = (a: Ajustes): string[] => DE_JUEGO.filter((c) => a[c] !== AJUSTES_BASE[c])
