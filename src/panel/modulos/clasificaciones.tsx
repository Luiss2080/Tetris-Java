import { CalendarDays, Gamepad2, Hash, Layers, ListOrdered, Medal, Timer, User } from 'lucide-react'
import { dia, duracion, modo, num, texto } from '../formato'
import type { Definicion } from '../tipos'
import { MiniModo, Persona } from '../Adornos'
import { ACCION_ANULAR } from './marcas'

export const clasificaciones: Definicion = {
  vista: 'clasificaciones',
  uno: 'puesto',
  icono: ListOrdered,
  columnas: [
    { clave: 'puesto', titulo: 'Puesto', icono: Hash, orden: 'puesto', celda: (f) => <span className="inline-grid size-8 place-items-center rounded-full bg-maiz font-titulo font-extrabold text-fondo">{texto(f.puesto)}</span> },
    { clave: 'jugador', titulo: 'Jugador', icono: User, orden: 'jugador', celda: (f) => <Persona nombre={f.jugador} /> },
    { clave: 'categoria', titulo: 'Tabla', icono: Gamepad2, celda: (f) => <span className="flex items-center justify-center gap-2"><MiniModo modo={f.categoria} /> {f.reto ? `Reto ${dia(f.reto)}` : modo(f.categoria)}</span> },
    { clave: 'puntos', titulo: 'Puntos', icono: Medal, orden: 'puntos', celda: (f) => num(f.puntos) },
    { clave: 'lineas', titulo: 'Líneas', icono: Layers, orden: 'lineas', celda: (f) => num(f.lineas) },
    { clave: 'tiempo', titulo: 'Tiempo', icono: Timer, orden: 'tiempo', celda: (f) => duracion(f.tiempo) },
    { clave: 'fecha', titulo: 'Fecha', icono: CalendarDays, orden: 'fecha', celda: (f) => dia(f.fecha) },
  ],
  filtros: [{ nombre: 'fecha', etiqueta: 'Día del reto', tipo: 'date', ayuda: 'Se usa en la pestaña Reto.' }],
  ficha: (f) => ({
    titulo: texto(f.jugador),
    destacado: ['Puesto', texto(f.puesto)],
    datos: [['Puntos', num(f.puntos)], ['Líneas', num(f.lineas)]],
  }),
  cuerpo: (f) => [['Tabla', f.reto ? `Reto del ${dia(f.reto)}` : modo(f.categoria)], ['Tiempo', duracion(f.tiempo)], ['Fecha de la marca', dia(f.fecha)]],
  acciones: [{ ...ACCION_ANULAR, si: undefined }],
}
