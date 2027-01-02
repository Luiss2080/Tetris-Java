/** Los tres roles, cuántas cuentas tienen y la matriz editable de permisos. */
import { Check, Gamepad2, ShieldCheck, ShieldHalf, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import { NOMBRE_ROL, ROLES } from '../compartido/cuentas'
import { asignable, LISTA_PERMISOS, PERMISOS, ROLES_CONFIGURABLES, type Permiso, type RolConfigurable } from '../compartido/panel'
import { usePanel } from './contexto'
import { EncabezadoPanel } from './Encabezado'
import { Modal } from './Modal'
import type { Modulo } from './modulos'

interface Datos {
  cuentas: Record<string, number>
  matriz: Record<RolConfigurable, Permiso[]>
}

const ICONOS = { jugador: Gamepad2, moderador: ShieldHalf, administrador: ShieldCheck }
const VACIA: Datos['matriz'] = { jugador: [], moderador: [] }

export function Roles({ modulo }: { modulo: Modulo }) {
  const { refrescar } = usePanel()
  const [datos, setDatos] = useState<Datos>()
  const [marcados, setMarcados] = useState<Datos['matriz']>(VACIA)
  const [confirmar, setConfirmar] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(() => {
    api<Datos>('GET', '/api/panel/roles')
      .then((d) => { setDatos(d); setMarcados(d.matriz) })
      .catch((e) => setMensaje(mensajeDe(e)))
  }, [])
  useEffect(cargar, [cargar])

  const guardar = async () => {
    setConfirmar(false)
    try {
      for (const r of cambiados) await api('PUT', `/api/panel/roles/${r}`, { permisos: marcados[r] })
      setMensaje('Permisos guardados.')
      cargar()
      refrescar()
    } catch (e) {
      setMensaje(mensajeDe(e))
    }
  }

  const difieren = (r: RolConfigurable) => LISTA_PERMISOS.filter((p) => datos?.matriz[r].includes(p) !== marcados[r].includes(p)).length
  const cambiados = datos ? ROLES_CONFIGURABLES.filter((r) => difieren(r) > 0) : []
  const cambios = datos ? ROLES_CONFIGURABLES.reduce((n, r) => n + difieren(r), 0) : 0
  const alternar = (r: RolConfigurable, p: Permiso, si: boolean) =>
    setMarcados((m) => ({ ...m, [r]: si ? [...m[r], p] : m[r].filter((x) => x !== p) }))

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPanel modulo={modulo} />
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
        {ROLES.map((r) => {
          const Icono = ICONOS[r]
          return (
            <li key={r} className="aparece flex flex-col items-center gap-1 ladrillo p-4 text-center">
              <Icono aria-hidden className="size-8 text-maiz" />
              <b className="font-titulo text-lg">{NOMBRE_ROL[r]}</b>
              <span className="font-titulo text-3xl font-extrabold text-esmalte">{datos?.cuentas[r] ?? 0}</span>
              <span className="text-sm text-suave">{r === 'administrador' ? 'Todos los permisos' : `${marcados[r].length} de ${LISTA_PERMISOS.filter((p) => asignable(r, p)).length} permisos`}</span>
            </li>
          )
        })}
      </ul>
      <section aria-label="Matriz de permisos" className="overflow-x-auto ladrillo">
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
                    {r !== 'administrador' && asignable(r, p) ? (
                      <input type="checkbox" aria-label={`${PERMISOS[p]} para ${NOMBRE_ROL[r]}`} checked={marcados[r].includes(p)} onChange={(e) => alternar(r, p, e.target.checked)} className="size-5 accent-[var(--esmalte)]" />
                    ) : r === 'administrador' ? <Check role="img" aria-label="Sí" className="mx-auto size-5 text-esmalte" /> : <X role="img" aria-label="No" className="mx-auto size-5 text-suave" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Boton disabled={!cambios} onClick={() => setMarcados(datos!.matriz)}>Descartar</Boton>
        <Boton tono="maiz" disabled={!cambios} onClick={() => setConfirmar(true)}>Guardar permisos</Boton>
        <span role="status" className="text-sm font-bold text-esmalte">{mensaje}</span>
      </div>
      {confirmar && (
        <Modal
          ficha={{ titulo: cambiados.map((r) => NOMBRE_ROL[r]).join(' y '), destacado: ['Cambios', String(cambios)], datos: [['Cuentas afectadas', String(cambiados.reduce((n, r) => n + (datos?.cuentas[r] ?? 0), 0))]] }}
          titulo="¿Aplicar los nuevos permisos?" icono={ShieldHalf} alCerrar={() => setConfirmar(false)}
          pie={<><Boton onClick={() => setConfirmar(false)} data-foco>Cancelar</Boton><Boton tono="brasa" onClick={() => void guardar()}>Aplicar</Boton></>}
        >
          <p className="m-0 rounded-2xl border border-dashed border-brasa p-4 text-center">El cambio vale de inmediato para todas las cuentas de esos roles y queda en la auditoría.</p>
        </Modal>
      )}
    </div>
  )
}
