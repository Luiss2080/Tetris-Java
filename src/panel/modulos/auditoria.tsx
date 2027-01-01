import { Activity, Boxes, CalendarDays, FileText, ScrollText, User } from 'lucide-react'
import { accion, entidad, ENTIDADES, momento, texto } from '../formato'
import type { Definicion } from '../tipos'
import { Persona } from '../Adornos'

export const auditoria: Definicion = {
  vista: 'auditoria',
  uno: 'registro',
  icono: ScrollText,
  columnas: [
    { clave: 'fecha', titulo: 'Cuándo', icono: CalendarDays, orden: 'fecha', celda: (f) => momento(f.fecha) },
    { clave: 'autor', titulo: 'Quién', icono: User, orden: 'autor', celda: (f) => <Persona nombre={f.autor} /> },
    { clave: 'accion', titulo: 'Acción', icono: Activity, orden: 'accion', celda: (f) => accion(f.accion) },
    { clave: 'entidad', titulo: 'Módulo', icono: Boxes, orden: 'entidad', celda: (f) => entidad(f.entidad) },
    { clave: 'detalle', titulo: 'Detalle', icono: FileText, ancha: true, celda: (f) => texto(f.detalle) || texto(f.referencia) },
  ],
  filtros: [
    { nombre: 'entidad', etiqueta: 'Módulo', tipo: 'select', opciones: [['', 'Todos'], ...Object.entries(ENTIDADES)] },
    { nombre: 'desde', etiqueta: 'Desde', tipo: 'date' },
    { nombre: 'hasta', etiqueta: 'Hasta', tipo: 'date' },
  ],
  ficha: (f) => ({
    titulo: texto(f.autor),
    destacado: ['Acción', accion(f.accion)],
    datos: [['Módulo', entidad(f.entidad)], ['Cuándo', momento(f.fecha)]],
  }),
  cuerpo: (f) => [['Detalle', texto(f.detalle) || 'Sin más datos'], ['Referencia', texto(f.referencia)]],
  acciones: [],
}
