import { CalendarDays, Mail, Pencil, ShieldCheck, ToggleRight, Trash2, Trophy, User, Users } from 'lucide-react'
import { api } from '../../api/cliente'
import { NOMBRE_ROL, ROLES } from '../../compartido/cuentas'
import type { Fila } from '../../compartido/panel'
import { dia, modo, num, rol, texto } from '../formato'
import type { Campo, Definicion, Valores } from '../tipos'

const ROLES_OPCIONES: [string, string][] = ROLES.map((r) => [r, NOMBRE_ROL[r]])
const CAMPOS: Campo[] = [
  { nombre: 'nombre', etiqueta: 'Nombre' },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email' },
  { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', opciones: ROLES_OPCIONES },
]
const estado = (f: Fila) => (f.bloqueado ? 'Suspendida' : 'Activa')
const pintarEstado = (f: Fila) => <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${f.bloqueado ? 'border-brasa text-brasa' : 'border-esmalte text-esmalte'}`}>{estado(f)}</span>

export const jugadores: Definicion = {
  vista: 'jugadores',
  uno: 'jugador',
  icono: Users,
  columnas: [
    { clave: 'nombre', titulo: 'Jugador', icono: User, orden: 'nombre', celda: (f) => <><b className="block">{texto(f.nombre)}</b>{f.demo ? <small className="text-suave">Cuenta de demostración</small> : null}</> },
    { clave: 'correo', titulo: 'Correo', icono: Mail, orden: 'correo', ancha: true, celda: (f) => <span className="break-all">{texto(f.correo)}</span> },
    { clave: 'rol', titulo: 'Rol', icono: ShieldCheck, orden: 'rol', celda: (f) => rol(f.rol) },
    { clave: 'mejor', titulo: 'Mejor', icono: Trophy, orden: 'mejor', celda: (f) => num(f.mejor) },
    { clave: 'alta', titulo: 'Alta', icono: CalendarDays, orden: 'alta', celda: (f) => dia(f.alta) },
    { clave: 'bloqueado', titulo: 'Estado', icono: ToggleRight, celda: pintarEstado },
  ],
  filtros: [
    { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', opciones: [['', 'Todos'], ...ROLES_OPCIONES] },
    { nombre: 'demo', etiqueta: 'Origen', tipo: 'select', opciones: [['', 'Todas'], ['1', 'Demostración'], ['0', 'Registradas']] },
    { nombre: 'desde', etiqueta: 'Alta desde', tipo: 'date' },
    { nombre: 'hasta', etiqueta: 'Alta hasta', tipo: 'date' },
  ],
  ficha: (f) => ({
    titulo: texto(f.nombre),
    destacado: ['Mejor puntaje', num(f.mejor)],
    datos: [['Marcas', num(f.marcas)], ['Rol', rol(f.rol)], ['Estado', estado(f)], ['Alta', dia(f.alta)]],
  }),
  cuerpo: (f) => [['Correo', texto(f.correo)], ['Origen', f.demo ? 'Cuenta de demostración' : 'Registro propio'], ['Número de cuenta', texto(f.id)]],
  detalle: {
    url: (f) => `/api/panel/jugadores/${f.id}`,
    pintar: (d) => {
      const { marcas } = d as { marcas: { categoria: string; partidas: number; puntos: number }[] }
      if (!marcas.length) return <p className="m-0 text-center text-sm text-suave">Todavía no tiene marcas válidas.</p>
      return (
        <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
          {marcas.map((m) => <li key={m.categoria} className="rounded-xl border border-esmalte px-3 py-2 text-center text-sm"><b className="block">{modo(m.categoria)}</b>{num(m.puntos)} puntos · {m.partidas}</li>)}
        </ul>
      )
    },
  },
  crear: {
    permiso: 'jugadores.gestionar',
    formulario: () => ({
      titulo: 'Crear cuenta', boton: 'Crear',
      campos: [...CAMPOS, { nombre: 'clave', etiqueta: 'Contraseña', tipo: 'password', ayuda: '8 o más, con letra y número.' }],
      inicial: { nombre: '', correo: '', rol: 'jugador', clave: '' },
      enviar: (v: Valores) => api('POST', '/api/panel/jugadores', v),
    }),
  },
  acciones: [
    {
      nombre: 'Editar', icono: Pencil, permiso: 'jugadores.gestionar',
      abrir: (f) => ({
        formulario: {
          titulo: 'Editar cuenta', boton: 'Guardar',
          campos: [...CAMPOS, { nombre: 'bloqueado', etiqueta: 'Suspender la cuenta (cierra sus sesiones)', tipo: 'check' }],
          inicial: { nombre: texto(f.nombre), correo: texto(f.correo), rol: texto(f.rol), bloqueado: Boolean(f.bloqueado) },
          enviar: (v) => api('PATCH', `/api/panel/jugadores/${f.id}`, v),
        },
      }),
    },
    {
      nombre: 'Borrar', icono: Trash2, permiso: 'jugadores.gestionar',
      abrir: (f) => ({
        confirmar: {
          pregunta: `¿Borrar la cuenta de ${f.nombre}?`,
          aviso: 'Se borran también sus marcas, su progreso y sus sesiones. No se puede deshacer.',
          boton: 'Sí, borrar',
          enviar: () => api('DELETE', `/api/panel/jugadores/${f.id}`),
        },
      }),
    },
  ],
}
