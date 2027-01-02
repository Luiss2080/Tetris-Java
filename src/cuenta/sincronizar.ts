/** Lleva el progreso entre el navegador y la cuenta. Sin React. */
import { limpiarProgreso, type Progreso } from '../compartido/fusion'
import { MODOS, type Modo } from '../motor/modos'
import { AJUSTES_BASE, MAX_PERFILES, type Ajustes } from '../persistencia/ajustes'
import type { Almacen } from '../persistencia/almacen'
import { leerEstadisticas } from '../persistencia/progreso'
import { leerRecords } from '../persistencia/records'
import { leerCampania } from '../taller/campania'

const MODOS_TODOS = Object.keys(MODOS) as Modo[]

export const leerProgresoLocal = (a: Almacen): Progreso =>
  limpiarProgreso({ estadisticas: leerEstadisticas(a), campania: leerCampania(a), records: Object.fromEntries(MODOS_TODOS.map((m) => [m, leerRecords(a, m)])) })

export function guardarProgresoLocal(a: Almacen, p: Progreso): void {
  a.guardar('estadisticas', p.estadisticas)
  a.guardar('campania', p.campania)
  for (const modo of MODOS_TODOS) a.guardar(`records:${modo}`, p.records[modo] ?? [])
}

export const duenioLocal = (a: Almacen): number | null => a.leer<number | null>('duenio', null)

/** Lo que se sube: nada si el progreso de este navegador es de otra cuenta. */
export function progresoParaSubir(a: Almacen, usuarioId: number): Progreso {
  const duenio = duenioLocal(a)
  return duenio !== null && duenio !== usuarioId ? limpiarProgreso({}) : leerProgresoLocal(a)
}

/** Al salir, lo que ya está en la cuenta no se queda para quien use el equipo después. */
export function olvidarProgresoLocal(a: Almacen): void {
  guardarProgresoLocal(a, limpiarProgreso({}))
  a.guardar('repeticion', null)
  a.guardar('duenio', null)
}

const perfilesSeguros = (v: unknown): Ajustes['perfiles'] =>
  (Array.isArray(v) ? v : []).slice(0, MAX_PERFILES).flatMap((p: { nombre?: unknown; ajustes?: unknown } | null) =>
    p && typeof p.nombre === 'string' && p.ajustes && typeof p.ajustes === 'object'
      ? [{ nombre: p.nombre.slice(0, 24), ajustes: perfilLimpio(p.ajustes as Record<string, unknown>) }]
      : [])

function perfilLimpio(crudo: Record<string, unknown>) {
  const copia = { ...crudo }
  delete copia.perfiles
  return ajustesSeguros(copia)
}

/** Preferencias llegadas del servidor: solo claves conocidas y con el mismo tipo. */
export function ajustesSeguros(crudo: Record<string, unknown>): Partial<Ajustes> {
  const salida: Record<string, unknown> = {}
  for (const [clave, base] of Object.entries(AJUSTES_BASE)) {
    const v = crudo[clave]
    if (typeof v !== typeof base || v === null) continue
    if (clave === 'perfiles') salida[clave] = perfilesSeguros(v)
    else salida[clave] = clave === 'controles' ? { ...AJUSTES_BASE.controles, ...(v as object) } : v
  }
  return salida as Partial<Ajustes>
}
