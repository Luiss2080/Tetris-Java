/** Una cuenta de demostración por rol. Solo aparece si la API de desarrollo entrega cuentas. */
import { Gamepad2, ShieldCheck, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import { NOMBRE_ROL, type Rol } from '../../compartido/cuentas'

interface Acceso {
  rol: Rol
  correo: string
  clave: string
}

const ICONOS = { jugador: Gamepad2, moderador: Wrench, administrador: ShieldCheck }

export function AccesoRapido({ alElegir }: { alElegir: (a: Acceso) => void }) {
  const [accesos, setAccesos] = useState<Acceso[]>([])
  const [elegido, setElegido] = useState<Rol | null>(null)

  useEffect(() => {
    api<{ accesos: Acceso[] }>('GET', '/api/cuenta/accesos').then((r) => setAccesos(r.accesos)).catch(() => {})
  }, [])

  if (!accesos.length) return null
  return (
    <fieldset className="aparece m-0 rounded-2xl border border-borde bg-fondo p-2">
      <legend className="mx-auto px-2 text-xs font-bold text-suave">Acceso rápido por rol (solo desarrollo)</legend>
      <div className="grid grid-cols-3 gap-2">
        {accesos.map((a) => {
          const Icono = ICONOS[a.rol]
          return (
            <button key={a.rol} type="button" aria-pressed={elegido === a.rol} onClick={() => { setElegido(a.rol); alElegir(a) }} className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-borde bg-panel px-1 py-2 text-xs font-bold text-texto transition hover:-translate-y-0.5 hover:border-maiz aria-pressed:border-maiz max-sm:text-[0.7rem]">
              <Icono aria-hidden className="size-5 text-maiz" />
              {NOMBRE_ROL[a.rol]}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
