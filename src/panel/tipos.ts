/** Describe un módulo de listado del panel: columnas, filtros y acciones. */
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Fila, Permiso } from '../compartido/panel'

export type Valores = Record<string, string | boolean>

export interface Campo {
  nombre: string
  etiqueta: string
  tipo?: 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'check' | 'textarea'
  opciones?: [string, string][]
  ayuda?: string
}

export interface Columna {
  clave: string
  titulo: string
  icono: LucideIcon
  /** Nombre de la columna para ordenar en el servidor. */
  orden?: string
  /** Ocupa todo el ancho en las fichas del teléfono. */
  ancha?: boolean
  celda: (f: Fila) => ReactNode
}

export interface Ficha {
  titulo: string
  destacado: [string, string]
  datos: [string, string][]
}

export interface Formulario {
  titulo: string
  boton: string
  campos: Campo[]
  inicial: Valores
  enviar: (v: Valores) => Promise<unknown>
}

export interface Borrado {
  pregunta: string
  aviso: string
  boton: string
  enviar: () => Promise<unknown>
}

export interface Accion {
  nombre: string
  icono: LucideIcon
  permiso: Permiso
  /** Formulario de edición o confirmación, según lo que devuelva. */
  abrir: (f: Fila) => { formulario: Formulario } | { confirmar: Borrado }
  si?: (f: Fila) => boolean
}

export interface Definicion {
  vista: string
  uno: string
  icono: LucideIcon
  columnas: Columna[]
  filtros: Campo[]
  ficha: (f: Fila) => Ficha
  /** Lo que se muestra al lado del panel de color, sin repetirlo. */
  cuerpo: (f: Fila) => [string, string][]
  detalle?: { url: (f: Fila) => string; pintar: (datos: unknown) => ReactNode }
  crear?: { permiso: Permiso; formulario: () => Formulario }
  acciones: Accion[]
}
