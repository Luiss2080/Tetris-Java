import type { NivelIA } from '../ia/niveles'
import type { Reparto } from '../motor/aleatorio'
import type { Dificultad } from '../taller/campania'
import type { Sombrero } from '../taller/coleccion'
import type { Almacen } from './almacen'

export type Orden = 'izq' | 'der' | 'abajo' | 'rotar' | 'rotarInv' | 'caida' | 'reserva' | 'pausa' | 'piloto' | 'pista'
export type Tema = 'horno' | 'cal' | 'noche' | 'azulejo' | 'jardin'
export type Estilo = 'ladrillo' | 'esmalte' | 'plano' | 'plano-linea'

export const ORDENES: Record<Orden, string> = {
  izq: 'Mover a la izquierda', der: 'Mover a la derecha', abajo: 'Caída suave', rotar: 'Rotar',
  rotarInv: 'Rotar al revés', caida: 'Caída instantánea', reserva: 'Guardar pieza', pausa: 'Pausar',
  piloto: 'Piloto automático', pista: 'Mostrar pista',
}

export interface Ajustes {
  tema: Tema
  estilo: Estilo
  efectos: number
  musica: number
  silencio: boolean
  controles: Record<Orden, string>
  demora: number
  repeticion: number
  fantasma: boolean
  siguientes: number
  reparto: Reparto
  fijadoInmediato: boolean
  nivelInicial: number
  nivelIA: NivelIA
  velocidadIA: number
  pista: boolean
  nota: boolean
  ataques: boolean
  esmaltado: string
  sombrero: Sombrero['id']
  dificultad: Dificultad
  /** Tamaño del texto en porcentaje. */
  escala: number
  contraste: boolean
  daltonismo: boolean
  quieto: boolean
  vibracion: boolean
  perfiles: Perfil[]
}

/** Un juego de opciones guardado con nombre. */
export interface Perfil {
  nombre: string
  ajustes: Partial<Omit<Ajustes, 'perfiles'>>
}

export const MAX_PERFILES = 5

export function guardarPerfil(a: Ajustes, nombre: string): Perfil[] {
  const limpio = nombre.trim().slice(0, 24)
  if (!limpio) return a.perfiles
  const copia: Partial<Ajustes> = { ...a }
  delete copia.perfiles
  const otros = a.perfiles.filter((p) => p.nombre !== limpio)
  return [...otros, { nombre: limpio, ajustes: copia }].slice(-MAX_PERFILES)
}

export const AJUSTES_BASE: Ajustes = {
  tema: 'horno', estilo: 'ladrillo', efectos: 0.6, musica: 0.35, silencio: false,
  controles: {
    izq: 'ArrowLeft', der: 'ArrowRight', abajo: 'ArrowDown', rotar: 'ArrowUp', rotarInv: 'KeyZ',
    caida: 'Space', reserva: 'KeyC', pausa: 'KeyP', piloto: 'KeyI', pista: 'KeyH',
  },
  demora: 150, repeticion: 45, fantasma: true, siguientes: 3, reparto: 'bolsa', fijadoInmediato: false,
  nivelInicial: 1, nivelIA: 'oficial', velocidadIA: 2, pista: false, nota: true, ataques: true,
  esmaltado: 'fabrica', sombrero: 'casco', dificultad: 'normal', escala: 100, contraste: false,
  daltonismo: false, quieto: false, vibracion: true, perfiles: [],
}

export function cargarAjustes(almacen: Almacen): Ajustes {
  const guardado = almacen.leer<Partial<Ajustes>>('ajustes', {})
  return { ...AJUSTES_BASE, ...guardado, controles: { ...AJUSTES_BASE.controles, ...guardado.controles } }
}

export const guardarAjustes = (almacen: Almacen, a: Ajustes): void => almacen.guardar('ajustes', a)

/** Asigna una tecla a una orden; si otra la usaba, se intercambian. */
export function reasignar(controles: Ajustes['controles'], orden: Orden, tecla: string): Ajustes['controles'] {
  const nuevos = { ...controles }
  const dueña = (Object.keys(nuevos) as Orden[]).find((o) => nuevos[o] === tecla)
  if (dueña) nuevos[dueña] = nuevos[orden]
  nuevos[orden] = tecla
  return nuevos
}
