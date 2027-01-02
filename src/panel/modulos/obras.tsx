import { Eye, EyeOff, Gauge, Layers, Milestone, Pencil, Tag, Target, Timer, ToggleRight, Trash2 } from 'lucide-react'
import { api } from '../../api/cliente'
import { textoMeta } from '../../taller/campania'
import type { Obra } from '../../motor/partida'
import { Pastilla } from '../Adornos'
import { num, texto } from '../formato'
import type { Campo, Definicion, Valores } from '../tipos'

const TIPOS: [string, string][] = [['lineas', 'Hiladas'], ['puntos', 'Puntos'], ['cuartetos', 'Hornadas completas']]
const CAMPOS: Campo[] = [
  { nombre: 'nombre', etiqueta: 'Nombre del nivel' },
  { nombre: 'tipo', etiqueta: 'Tipo de meta', tipo: 'select', opciones: TIPOS },
  { nombre: 'valor', etiqueta: 'Cantidad a lograr', tipo: 'number' },
  { nombre: 'segundos', etiqueta: 'Tiempo en segundos', tipo: 'number', ayuda: 'Entre 30 y 900' },
  { nombre: 'gravedad', etiqueta: 'Velocidad de caída', tipo: 'number', ayuda: 'Entre 1 y 15' },
  { nombre: 'escombro', etiqueta: 'Filas de escombro', tipo: 'number', ayuda: 'Entre 0 y 12' },
  { nombre: 'activo', etiqueta: 'Publicado en la campaña', tipo: 'check' },
]
const meta = (f: { tipo: unknown; valor: unknown }) => textoMeta(texto(f.tipo) as Obra['tipo'], Number(f.valor))
const cuerpo = (v: Valores) => v

export const obras: Definicion = {
  vista: 'obras',
  uno: 'nivel',
  icono: Milestone,
  columnas: [
    { clave: 'nombre', titulo: 'Nivel', icono: Tag, orden: 'nombre', celda: (f) => <b>{texto(f.nombre)}</b> },
    { clave: 'valor', titulo: 'Meta', icono: Target, orden: 'valor', celda: (f) => meta(f as never) },
    { clave: 'segundos', titulo: 'Tiempo', icono: Timer, orden: 'segundos', celda: (f) => `${num(f.segundos)} s` },
    { clave: 'gravedad', titulo: 'Velocidad', icono: Gauge, orden: 'gravedad', celda: (f) => num(f.gravedad) },
    { clave: 'escombro', titulo: 'Escombro', icono: Layers, celda: (f) => num(f.escombro) },
    { clave: 'activo', titulo: 'Estado', icono: ToggleRight, celda: (f) => <Pastilla bien={Boolean(f.activo)} icono={f.activo ? Eye : EyeOff}>{f.activo ? 'Publicado' : 'Oculto'}</Pastilla> },
  ],
  filtros: [{ nombre: 'tipo', etiqueta: 'Tipo de meta', tipo: 'select', opciones: [['', 'Todos'], ...TIPOS] }],
  ficha: (f) => ({
    titulo: texto(f.nombre),
    destacado: ['Meta', meta(f as never)],
    datos: [['Tiempo', `${num(f.segundos)} s`], ['Estado', f.activo ? 'Publicado' : 'Oculto']],
  }),
  cuerpo: (f) => [['Velocidad de caída', num(f.gravedad)], ['Filas de escombro', num(f.escombro)]],
  crear: {
    permiso: 'obras.gestionar',
    formulario: () => ({
      titulo: 'Crear nivel', boton: 'Crear', campos: CAMPOS,
      inicial: { nombre: '', tipo: 'lineas', valor: '10', segundos: '150', gravedad: '3', escombro: '0', activo: true },
      enviar: (v) => api('POST', '/api/panel/obras', cuerpo(v)),
    }),
  },
  acciones: [
    {
      nombre: 'Editar', icono: Pencil, permiso: 'obras.gestionar',
      abrir: (f) => ({
        formulario: {
          titulo: 'Editar nivel', boton: 'Guardar', campos: CAMPOS,
          inicial: {
            nombre: texto(f.nombre), tipo: texto(f.tipo), valor: texto(f.valor), segundos: texto(f.segundos),
            gravedad: texto(f.gravedad), escombro: texto(f.escombro), activo: Boolean(f.activo),
          },
          enviar: (v) => api('PATCH', `/api/panel/obras/${f.id}`, cuerpo(v)),
        },
      }),
    },
    {
      nombre: 'Borrar', icono: Trash2, permiso: 'obras.gestionar',
      abrir: (f) => ({
        confirmar: {
          pregunta: `¿Borrar el nivel «${f.nombre}»?`, aviso: 'Deja de aparecer en la campaña. Las estrellas ya ganadas se conservan.',
          boton: 'Sí, borrar', enviar: () => api('DELETE', `/api/panel/obras/${f.id}`),
        },
      }),
    },
  ],
}
