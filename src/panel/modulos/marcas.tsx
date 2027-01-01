import { Ban, CalendarDays, Check, Gamepad2, Layers, Medal, RotateCcw, Timer, ToggleRight, Trash2, Trophy, User } from 'lucide-react'
import { api } from '../../api/cliente'
import type { Fila } from '../../compartido/panel'
import { dia, duracion, modo, momento, num, OPCIONES_MODO, texto } from '../formato'
import type { Accion, Definicion } from '../tipos'
import { Hiladas, MiniModo, Pastilla, Persona } from '../Adornos'

const borrar = (f: Fila) => ({
  confirmar: {
    pregunta: '¿Borrar esta marca?',
    aviso: `Se elimina la partida de ${f.jugador} con su repetición. Si solo quieres sacarla de la tabla, anúlala.`,
    boton: 'Sí, borrar',
    enviar: () => api('DELETE', `/api/panel/marcas/${f.id}`),
  },
})

export const ACCION_ANULAR: Accion = {
  nombre: 'Anular', icono: Ban, permiso: 'marcas.moderar', si: (f) => !f.oculta,
  abrir: (f) => ({
    formulario: {
      titulo: 'Anular marca', boton: 'Anular',
      campos: [{ nombre: 'motivo', etiqueta: 'Motivo (queda en la auditoría)', tipo: 'textarea' }],
      inicial: { motivo: '' },
      enviar: (v) => api('PATCH', `/api/moderacion/puntuaciones/${f.id}`, { oculta: true, motivo: v.motivo }),
    },
  }),
}

export const marcas: Definicion = {
  vista: 'marcas',
  uno: 'marca',
  icono: Trophy,
  columnas: [
    { clave: 'jugador', titulo: 'Jugador', icono: User, orden: 'jugador', celda: (f) => <Persona nombre={f.jugador} /> },
    { clave: 'categoria', titulo: 'Modo', icono: Gamepad2, orden: 'categoria', celda: (f) => <span className="flex items-center justify-center gap-2"><MiniModo modo={f.categoria} /> {modo(f.categoria)}</span> },
    { clave: 'puntos', titulo: 'Puntos', icono: Medal, orden: 'puntos', celda: (f) => num(f.puntos) },
    { clave: 'lineas', titulo: 'Líneas', icono: Layers, orden: 'lineas', celda: (f) => <Hiladas lineas={f.lineas} texto={num(f.lineas)} /> },
    { clave: 'tiempo', titulo: 'Tiempo', icono: Timer, orden: 'tiempo', celda: (f) => duracion(f.tiempo) },
    { clave: 'fecha', titulo: 'Fecha', icono: CalendarDays, orden: 'fecha', celda: (f) => momento(f.fecha) },
    { clave: 'oculta', titulo: 'Estado', icono: ToggleRight, celda: (f) => <Pastilla bien={!f.oculta} icono={f.oculta ? Ban : Check}>{f.oculta ? 'Anulada' : 'Válida'}</Pastilla> },
  ],
  filtros: [
    { nombre: 'categoria', etiqueta: 'Modo', tipo: 'select', opciones: [['', 'Todos'], ...OPCIONES_MODO] },
    { nombre: 'minimo', etiqueta: 'Puntos mínimos', tipo: 'number' },
    { nombre: 'desde', etiqueta: 'Desde', tipo: 'date' },
    { nombre: 'hasta', etiqueta: 'Hasta', tipo: 'date' },
  ],
  ficha: (f) => ({
    titulo: texto(f.jugador),
    destacado: ['Puntos', num(f.puntos)],
    datos: [['Modo', modo(f.categoria)], ['Líneas', num(f.lineas)], ['Tiempo', duracion(f.tiempo)], ['Fecha', dia(f.fecha)]],
  }),
  cuerpo: (f) => [
    ['Estado', f.oculta ? 'Anulada' : 'Válida'], ['Nivel alcanzado', texto(f.nivel)], ['Objetivo cumplido', f.ganada ? 'Sí' : 'No'],
    ...(f.oculta ? [['Motivo', texto(f.motivo) || 'Sin motivo escrito'] as [string, string]] : []),
  ],
  detalle: {
    url: (f) => `/api/panel/marcas/${f.id}`,
    pintar: (d) => {
      const r = d as { coincide: boolean; piezas: number; semilla: number }
      return (
        <p className={`m-0 rounded-2xl border p-3 text-center text-sm font-bold ${r.coincide ? 'border-esmalte' : 'border-brasa'}`}>
          {r.coincide ? 'La repetición coincide con la marca.' : 'La repetición no coincide con la marca.'}
          <span className="block font-normal text-suave">{r.piezas} piezas · semilla {r.semilla}</span>
        </p>
      )
    },
  },
  acciones: [
    ACCION_ANULAR,
    {
      nombre: 'Restaurar', icono: RotateCcw, permiso: 'marcas.moderar', si: (f) => Boolean(f.oculta),
      abrir: (f) => ({
        confirmar: {
          pregunta: '¿Restaurar la marca?', aviso: 'Vuelve a contar en la clasificación.', boton: 'Restaurar',
          enviar: () => api('PATCH', `/api/moderacion/puntuaciones/${f.id}`, { oculta: false }),
        },
      }),
    },
    { nombre: 'Borrar', icono: Trash2, permiso: 'marcas.moderar', abrir: borrar },
  ],
}
