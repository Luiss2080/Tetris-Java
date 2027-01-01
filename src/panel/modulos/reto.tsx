import { CalendarDays, Medal, Pencil, Repeat, Tag, ToggleRight, Trash2, Users } from 'lucide-react'
import { api } from '../../api/cliente'
import { dia, HOY, num, texto } from '../formato'
import type { Campo, Definicion, Valores } from '../tipos'

const CAMPOS: Campo[] = [
  { nombre: 'titulo', etiqueta: 'Título' },
  { nombre: 'nota', etiqueta: 'Nota para los jugadores', tipo: 'textarea' },
  { nombre: 'activo', etiqueta: 'Abierto para jugar', tipo: 'check' },
]
const guardar = (fecha: string, v: Valores) => api('PUT', `/api/panel/retos/${fecha}`, v)

export const reto: Definicion = {
  vista: 'reto',
  uno: 'reto',
  icono: CalendarDays,
  columnas: [
    { clave: 'fecha', titulo: 'Fecha', icono: CalendarDays, orden: 'fecha', celda: (f) => <b>{dia(f.fecha)}</b> },
    { clave: 'titulo', titulo: 'Título', icono: Tag, orden: 'titulo', celda: (f) => texto(f.titulo) },
    { clave: 'intentos', titulo: 'Intentos', icono: Repeat, orden: 'intentos', celda: (f) => num(f.intentos) },
    { clave: 'jugadores', titulo: 'Jugadores', icono: Users, orden: 'jugadores', celda: (f) => num(f.jugadores) },
    { clave: 'mejor', titulo: 'Mejor', icono: Medal, orden: 'mejor', celda: (f) => num(f.mejor) },
    { clave: 'activo', titulo: 'Estado', icono: ToggleRight, celda: (f) => <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${f.activo ? 'border-esmalte text-esmalte' : 'border-brasa text-brasa'}`}>{f.activo ? 'Abierto' : 'Cerrado'}</span> },
  ],
  filtros: [
    { nombre: 'desde', etiqueta: 'Desde', tipo: 'date' },
    { nombre: 'hasta', etiqueta: 'Hasta', tipo: 'date' },
  ],
  ficha: (f) => ({
    titulo: texto(f.titulo),
    destacado: ['Día', dia(f.fecha)],
    datos: [['Intentos', num(f.intentos)], ['Jugadores', num(f.jugadores)], ['Mejor', num(f.mejor)], ['Estado', f.activo ? 'Abierto' : 'Cerrado']],
  }),
  cuerpo: (f) => [['Nota publicada', texto(f.nota) || 'Sin nota'], ['Origen', f.programado ? 'Programado desde el panel' : 'Reto automático'], ['Reglas', 'Ultra de dos minutos, tres intentos']],
  crear: {
    permiso: 'reto.gestionar',
    formulario: () => ({
      titulo: 'Programar reto', boton: 'Programar',
      campos: [{ nombre: 'fecha', etiqueta: 'Día', tipo: 'date' }, ...CAMPOS],
      inicial: { fecha: HOY(), titulo: '', nota: '', activo: true },
      enviar: (v) => guardar(String(v.fecha), v),
    }),
  },
  acciones: [
    {
      nombre: 'Editar', icono: Pencil, permiso: 'reto.gestionar', si: (f) => Boolean(f.programado) || String(f.fecha) >= HOY(),
      abrir: (f) => ({
        formulario: {
          titulo: 'Editar reto', boton: 'Guardar', campos: CAMPOS,
          inicial: { titulo: texto(f.titulo), nota: texto(f.nota), activo: Boolean(f.activo) },
          enviar: (v) => guardar(texto(f.fecha), v),
        },
      }),
    },
    {
      nombre: 'Borrar', icono: Trash2, permiso: 'reto.gestionar', si: (f) => Boolean(f.programado),
      abrir: (f) => ({
        confirmar: {
          pregunta: '¿Quitar la programación?',
          aviso: 'El día vuelve a ser un reto automático abierto. Las marcas no se borran.',
          boton: 'Sí, quitar',
          enviar: () => api('DELETE', `/api/panel/retos/${f.fecha}`),
        },
      }),
    },
  ],
}
