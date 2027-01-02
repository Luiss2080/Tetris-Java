/** Estructura de la cabecera, el pie y el menú móvil. */
import { Award, BookOpen, Bot, Calculator, CalendarDays, CircleUserRound, Cookie, Flame, HardHat, HelpCircle, Hourglass, Image, Leaf, ListOrdered, Megaphone, Milestone, ScrollText, Settings, ShieldCheck, Store, Swords, Timer, Trophy } from 'lucide-react'
import { MODOS, type Modo } from '../motor/modos'

export type Icono = typeof Flame

export interface Enlace {
  ruta: string
  nombre: string
  detalle: string
  icono: Icono
}

export interface Menu {
  id: string
  nombre: string
  pie: string
  enlaces: Enlace[]
}

export const ICONOS_MODO: Record<Modo, Icono> = { maraton: Flame, sprint: Timer, ultra: Hourglass, zen: Leaf, duelo: Swords }

export const MENUS: Menu[] = [
  {
    id: 'modos',
    nombre: 'Modos',
    pie: 'Cinco formas de levantar el muro.',
    enlaces: (Object.keys(MODOS) as Modo[]).map((m) => ({ ruta: `/jugar/${m}`, nombre: MODOS[m].nombre, detalle: MODOS[m].lema, icono: ICONOS_MODO[m] })),
  },
  {
    id: 'taller',
    nombre: 'Taller',
    pie: 'Aprende cómo piensa el piloto.',
    enlaces: [
      { ruta: '/#maestro', nombre: 'Pregúntale al maestro', detalle: 'Elige pieza y mira dónde la pondría.', icono: Bot },
      { ruta: '/#puntos', nombre: 'Puntos y ritmo', detalle: 'Cuánto vale cada hilada.', icono: Calculator },
      { ruta: '/#casos', nombre: 'Casos de uso', detalle: 'Para qué sirve cada modo.', icono: BookOpen },
      { ruta: '/#preguntas', nombre: 'Preguntas', detalle: 'Lo que conviene saber.', icono: HelpCircle },
    ],
  },
  {
    id: 'progreso',
    nombre: 'Tu progreso',
    pie: 'Juega sin cuenta o sincroniza con una.',
    enlaces: [
      { ruta: '/campana', nombre: 'Campaña por niveles', detalle: 'Doce niveles, estrellas y rango.', icono: Milestone },
      { ruta: '/temporada', nombre: 'Temporada de obra', detalle: 'Pase gratuito, encargos y alacena.', icono: HardHat },
      { ruta: '/clasificacion', nombre: 'Clasificación', detalle: 'Los muros más altos por modo.', icono: ListOrdered },
      { ruta: '/jugar/reto', nombre: 'Reto diario', detalle: 'Las mismas piezas para todos.', icono: CalendarDays },
      { ruta: '/records', nombre: 'Récords', detalle: 'Tus diez mejores por modo.', icono: Trophy },
      { ruta: '/logros', nombre: 'Logros', detalle: 'Sellos por categorías.', icono: Award },
      { ruta: '/opciones', nombre: 'Opciones', detalle: 'Tema, sonido y controles.', icono: Settings },
      { ruta: '/perfil', nombre: 'Mi cuenta', detalle: 'Ingresar, perfil y sincronización.', icono: CircleUserRound },
    ],
  },
  {
    id: 'hornada',
    nombre: 'Hornada',
    pie: 'Lo que hay detrás del horno.',
    enlaces: [
      { ruta: '/negocios', nombre: 'Para colegios y negocios', detalle: 'Inserta el juego en tu web.', icono: Store },
      { ruta: '/novedades', nombre: 'Novedades', detalle: 'Qué cambió en cada versión.', icono: Megaphone },
      { ruta: '/creditos', nombre: 'Créditos', detalle: 'Tipografías, iconos y código.', icono: Image },
      { ruta: '/privacidad', nombre: 'Privacidad', detalle: 'Qué se guarda y dónde.', icono: ShieldCheck },
      { ruta: '/terminos', nombre: 'Términos', detalle: 'Condiciones de uso.', icono: ScrollText },
      { ruta: '/cookies', nombre: 'Cookies', detalle: 'Almacenamiento del navegador.', icono: Cookie },
    ],
  },
]
