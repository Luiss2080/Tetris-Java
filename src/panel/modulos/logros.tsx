import { Award, Gauge, Pencil, Tag, Target, ToggleRight, Trash2, Users } from 'lucide-react'
import { api } from '../../api/cliente'
import { METRICAS } from '../../compartido/panel'
import { metrica, num, texto } from '../formato'
import type { Campo, Definicion, Valores } from '../tipos'

const OPCIONES = Object.entries(METRICAS) as [string, string][]
const CAMPOS: Campo[] = [
  { nombre: 'nombre', etiqueta: 'Nombre del sello' },
  { nombre: 'detalle', etiqueta: 'Cómo se consigue' },
  { nombre: 'metrica', etiqueta: 'Métrica', tipo: 'select', opciones: OPCIONES },
  { nombre: 'meta', etiqueta: 'Meta', tipo: 'number' },
  { nombre: 'activo', etiqueta: 'Publicado en la web', tipo: 'check' },
]
const cuerpo = (v: Valores) => ({ ...v, meta: Number(v.meta) })

export const logros: Definicion = {
  vista: 'logros',
  uno: 'logro',
  icono: Award,
  columnas: [
    { clave: 'nombre', titulo: 'Sello', icono: Tag, orden: 'nombre', celda: (f) => <><b className="block">{texto(f.nombre)}</b><small className="text-suave">{texto(f.detalle)}</small></> },
    { clave: 'metrica', titulo: 'Métrica', icono: Gauge, orden: 'metrica', celda: (f) => metrica(f.metrica) },
    { clave: 'meta', titulo: 'Meta', icono: Target, orden: 'meta', celda: (f) => num(f.meta) },
    { clave: 'conseguido', titulo: 'Lo consiguieron', icono: Users, orden: 'conseguido', celda: (f) => num(f.conseguido) },
    { clave: 'activo', titulo: 'Estado', icono: ToggleRight, celda: (f) => <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${f.activo ? 'border-esmalte text-esmalte' : 'border-borde text-suave'}`}>{f.activo ? 'Publicado' : 'Oculto'}</span> },
  ],
  filtros: [{ nombre: 'metrica', etiqueta: 'Métrica', tipo: 'select', opciones: [['', 'Todas'], ...OPCIONES] }],
  ficha: (f) => ({
    titulo: texto(f.nombre),
    destacado: ['Lo consiguieron', num(f.conseguido)],
    datos: [['Meta', num(f.meta)], ['Estado', f.activo ? 'Publicado' : 'Oculto']],
  }),
  cuerpo: (f) => [['Cómo se consigue', texto(f.detalle)], ['Métrica', metrica(f.metrica)]],
  crear: {
    permiso: 'logros.gestionar',
    formulario: () => ({
      titulo: 'Crear sello', boton: 'Crear', campos: CAMPOS,
      inicial: { nombre: '', detalle: '', metrica: 'lineas', meta: '50', activo: true },
      enviar: (v) => api('POST', '/api/panel/logros', cuerpo(v)),
    }),
  },
  acciones: [
    {
      nombre: 'Editar', icono: Pencil, permiso: 'logros.gestionar',
      abrir: (f) => ({
        formulario: {
          titulo: 'Editar sello', boton: 'Guardar', campos: CAMPOS,
          inicial: { nombre: texto(f.nombre), detalle: texto(f.detalle), metrica: texto(f.metrica), meta: texto(f.meta), activo: Boolean(f.activo) },
          enviar: (v) => api('PATCH', `/api/panel/logros/${f.id}`, cuerpo(v)),
        },
      }),
    },
    {
      nombre: 'Borrar', icono: Trash2, permiso: 'logros.gestionar',
      abrir: (f) => ({
        confirmar: {
          pregunta: `¿Borrar el sello «${f.nombre}»?`, aviso: 'Deja de mostrarse a todos. El progreso de los jugadores no cambia.',
          boton: 'Sí, borrar', enviar: () => api('DELETE', `/api/panel/logros/${f.id}`),
        },
      }),
    },
  ],
}
