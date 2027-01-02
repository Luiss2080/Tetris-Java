/** Franja superior: estado real (con o sin conexión) y cambio de tema. Se encoge al bajar. */
import { Grid2x2, Moon, Palette, Sprout, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useAjustes } from '../estado/contexto'
import type { Tema } from '../persistencia/ajustes'

const suscribir = (aviso: () => void) => {
  window.addEventListener('online', aviso)
  window.addEventListener('offline', aviso)
  return () => {
    window.removeEventListener('online', aviso)
    window.removeEventListener('offline', aviso)
  }
}

const TEMAS: Record<Tema, { nombre: string; sigue: Tema; icono: typeof Sun }> = {
  horno: { nombre: 'Horno', sigue: 'cal', icono: Palette },
  cal: { nombre: 'Cal', sigue: 'noche', icono: Sun },
  noche: { nombre: 'Noche', sigue: 'azulejo', icono: Moon },
  azulejo: { nombre: 'Azulejo', sigue: 'jardin', icono: Grid2x2 },
  jardin: { nombre: 'Jardín', sigue: 'horno', icono: Sprout },
}

export function Franja({ encogida }: { encogida: boolean }) {
  const { ajustes, cambiar } = useAjustes()
  const conRed = useSyncExternalStore(suscribir, () => navigator.onLine)
  const { nombre, sigue, icono: Icono } = TEMAS[ajustes.tema]
  return (
    <div inert={encogida} className={`grid overflow-hidden border-b border-borde bg-fondo transition-all duration-300 ${encogida ? 'max-h-0 border-b-0' : 'max-h-10'}`}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 py-1 text-xs font-semibold text-suave">
        <span className="flex items-center gap-2 text-left">
          <span aria-hidden className={`size-2 shrink-0 rounded-full ${conRed ? 'bg-esmalte' : 'bg-maiz'}`} />
          {conRed ? 'Horno encendido' : 'Sin conexión: se juega igual'}
          <span className="max-sm:hidden">· juega sin cuenta o sincroniza con una</span>
        </span>
        <button type="button" onClick={() => cambiar({ tema: sigue })} aria-label={`Tema ${nombre}. Cambiar de tema`} className="flex min-h-7 cursor-pointer items-center gap-1.5 border-0 bg-transparent text-xs font-bold text-texto">
          <Icono aria-hidden className="size-3.5 text-maiz" /> {nombre}
        </button>
      </div>
    </div>
  )
}
