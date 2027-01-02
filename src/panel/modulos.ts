/** Módulos del panel: lugar en el menú, textos del encabezado y permiso que piden. */
import { Award, CalendarDays, Gauge, ListOrdered, Milestone, ScrollText, Settings, ShieldCheck, Trophy, Users, type LucideIcon } from 'lucide-react'
import type { Permiso } from '../compartido/panel'

export interface Modulo {
  id: string
  nombre: string
  grupo: string
  titulo: string
  resalte: string
  etiqueta: string
  texto: string
  icono: LucideIcon
  permiso?: Permiso
}

export const GRUPOS = ['Comunidad', 'Competencia', 'Sistema'] as const
export const DETALLE_GRUPO: Record<(typeof GRUPOS)[number], string> = {
  Comunidad: 'Quién juega', Competencia: 'Marcas y metas', Sistema: 'Acceso y control',
}

export const INICIO: Modulo = {
  id: '', nombre: 'Inicio', grupo: 'Resumen', titulo: 'El taller del', resalte: 'horno', etiqueta: 'Resumen',
  texto: 'Lo que pasa en Hornada y lo que pide atención.', icono: Gauge,
}

export const MODULOS: Modulo[] = [
  { id: 'jugadores', nombre: 'Jugadores', grupo: 'Comunidad', titulo: 'Cuentas y', resalte: 'jugadores', etiqueta: 'Comunidad', texto: 'Quién juega, con qué rol y cómo le va.', icono: Users, permiso: 'jugadores.ver' },
  { id: 'marcas', nombre: 'Marcas', grupo: 'Competencia', titulo: 'Marcas', resalte: 'enviadas', etiqueta: 'Moderación', texto: 'Cada partida comprobada. Las anuladas salen de la clasificación.', icono: Trophy, permiso: 'marcas.ver' },
  { id: 'clasificaciones', nombre: 'Clasificaciones', grupo: 'Competencia', titulo: 'Tablas de', resalte: 'posiciones', etiqueta: 'Competencia', texto: 'La mejor marca de cada jugador por modo y por día de reto.', icono: ListOrdered, permiso: 'marcas.ver' },
  { id: 'reto', nombre: 'Reto diario', grupo: 'Competencia', titulo: 'Reto', resalte: 'diario', etiqueta: 'Calendario', texto: 'Ponle nombre a cada día, deja una nota o ciérralo.', icono: CalendarDays, permiso: 'reto.ver' },
  { id: 'logros', nombre: 'Logros', grupo: 'Competencia', titulo: 'Sellos de', resalte: 'temporada', etiqueta: 'Metas', texto: 'Logros propios que se suman a los once del juego.', icono: Award, permiso: 'logros.ver' },
  { id: 'obras', nombre: 'Niveles', grupo: 'Competencia', titulo: 'Niveles de', resalte: 'campaña', etiqueta: 'Contenido', texto: 'Encargos especiales que se suman a la campaña.', icono: Milestone, permiso: 'obras.ver' },
  { id: 'auditoria', nombre: 'Auditoría', grupo: 'Sistema', titulo: 'Registro de', resalte: 'auditoría', etiqueta: 'Control', texto: 'Quién cambió qué y cuándo.', icono: ScrollText, permiso: 'auditoria.ver' },
  { id: 'roles', nombre: 'Roles', grupo: 'Sistema', titulo: 'Roles y', resalte: 'permisos', etiqueta: 'Acceso', texto: 'Qué puede hacer cada rol dentro del panel.', icono: ShieldCheck, permiso: 'roles.gestionar' },
  { id: 'ajustes', nombre: 'Ajustes', grupo: 'Sistema', titulo: 'Redes y', resalte: 'contacto', etiqueta: 'Sitio', texto: 'Lo que quede vacío no se muestra en la web.', icono: Settings, permiso: 'ajustes.gestionar' },
]
