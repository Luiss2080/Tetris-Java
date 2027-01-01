/** Los tres roles, cuántas cuentas tienen y qué puede hacer el moderador. */
import { Check, Gamepad2, ShieldCheck, ShieldHalf, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import { NOMBRE_ROL, ROLES } from '../compartido/cuentas'
import { LISTA_PERMISOS, PERMISOS, type Permiso } from '../compartido/panel'
import { usePanel } from './contexto'
import { EncabezadoPanel } from './Encabezado'
import { Modal } from './Modal'
import type { Modulo } from './modulos'

interface Datos {
  cuentas: Record<string, number>
  moderador: Permiso[]
}

const ICONOS = { jugador: Gamepad2, moderador: ShieldHalf, administrador: ShieldCheck }
const ASIGNABLES = LISTA_PERMISOS.filter((p) => p !== 'roles.gestionar')

export function Roles({ modulo }: { modulo: Modulo }) {
  const { refrescar } = usePanel()
  const [datos, setDatos] = useState<Datos>()
  const [marcados, setMarcados] = useState<Permiso[]>([])
  const [confirmar, setConfirmar] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(() => {
    api<Datos>('GET', '/api/panel/roles')
      .then((d) => { setDatos(d); setMarcados(d.moderador) })
      .catch((e) => setMensaje(mensajeDe(e)))
  }, [])
  useEffect(cargar, [cargar])

  const guardar = async () => {
    setConfirmar(false)
    try {
      await api('PUT', '/api/panel/roles/moderador', { permisos: marcados })
      setMensaje('Permisos guardados.')
      cargar()
      refrescar()
    } catch (e) {
      setMensaje(mensajeDe(e))
    }
  }

  const puede = (rol: string, p: Permiso) => rol === 'administrador' || (rol === 'moderador' && marcados.includes(p))
  const cambios = datos ? ASIGNABLES.filter((p) => datos.moderador.includes(p) !== marcados.includes(p)).length : 0

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPanel modulo={modulo} />
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
        {ROLES.map((r) => {
          const Icono = ICONOS[r]
          return (
            <li key={r} className="aparece flex flex-col items-center gap-1 rounded-2xl border border-borde bg-panel p-4 text-center">
              <Icono aria-hidden className="size-8 text-maiz" />
              <b className="font-titulo text-lg">{NOMBRE_ROL[r]}</b>
              <span className="font-titulo text-3xl font-extrabold text-esmalte">{datos?.cuentas[r] ?? 0}</span>
              <span className="text-sm text-suave">{r === 'administrador' ? 'Todos los permisos' : r === 'jugador' ? 'Solo juega' : `${marcados.length} de ${ASIGNABLES.length} permisos`}</span>
            </li>
          )
        })}
      </ul>
      <section aria-label="Matriz de permisos" className="overflow-x-auto rounded-3xl border border-borde bg-panel">
        <table className="w-full border-collapse text-center text-sm">
          <thead>
            <tr className="bg-fondo">
              <th scope="col" className="p-3 font-titulo">Permiso</th>
              {ROLES.map((r) => <th key={r} scope="col" className="p-3 font-titulo max-sm:px-1 max-sm:text-xs">{NOMBRE_ROL[r]}</th>)}
            </tr>
          </thead>
          <tbody>
            {LISTA_PERMISOS.map((p) => (
              <tr key={p} className="border-t border-borde">
                <th scope="row" className="p-2 font-semibold">{PERMISOS[p]}</th>
                {ROLES.map((r) => (
                  <td key={r} className="p-2">
                    {r === 'moderador' && p !== 'roles.gestionar' ? (
                      <input type="checkbox" aria-label={`${PERMISOS[p]} para ${NOMBRE_ROL[r]}`} checked={marcados.includes(p)} onChange={(e) => setMarcados((m) => (e.target.checked ? [...m, p] : m.filter((x) => x !== p)))} className="size-5 accent-[var(--esmalte)]" />
                    ) : puede(r, p) ? <Check role="img" aria-label="Sí" className="mx-auto size-5 text-esmalte" /> : <X role="img" aria-label="No" className="mx-auto size-5 text-suave" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Boton disabled={!cambios} onClick={() => setMarcados(datos!.moderador)}>Descartar</Boton>
        <Boton tono="maiz" disabled={!cambios} onClick={() => setConfirmar(true)}>Guardar permisos</Boton>
        <span role="status" className="text-sm font-bold text-esmalte">{mensaje}</span>
      </div>
      {confirmar && (
        <Modal
          ficha={{ titulo: 'Rol Moderador', destacado: ['Cambios', String(cambios)], datos: [['Cuentas afectadas', String(datos?.cuentas.moderador ?? 0)], ['Permisos', String(marcados.length)]] }}
          titulo="¿Aplicar los nuevos permisos?" icono={ShieldHalf} alCerrar={() => setConfirmar(false)}
          pie={<><Boton onClick={() => setConfirmar(false)} data-foco>Cancelar</Boton><Boton tono="brasa" onClick={() => void guardar()}>Aplicar</Boton></>}
        >
          <p className="m-0 rounded-2xl border border-dashed border-brasa p-4 text-center">El cambio vale de inmediato para todas las cuentas de moderación y queda en la auditoría.</p>
        </Modal>
      )}
    </div>
  )
}
