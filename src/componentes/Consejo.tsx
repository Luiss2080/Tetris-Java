/** Tito opina: nota de la última pieza y, si está activa, la explicación de la pista. */
import { analizarMovimiento } from '../ia/consejo'
import type { Sesion } from '../juego/sesion'
import { Mascota } from './Mascota'

export function Consejo({ sesion, pista }: { sesion: Sesion; pista: boolean }) {
  const { veredicto, automatico, partida } = sesion
  const movimiento = pista && !automatico ? sesion.pista() : null
  const a = movimiento && analizarMovimiento(partida.juego.rejilla, movimiento)
  const animo = veredicto && veredicto.nota < 40 ? 'preocupado' : veredicto && veredicto.nota >= 90 ? 'feliz' : 'normal'
  const media = sesion.calificadas ? Math.round(sesion.sumaNotas / sesion.calificadas) : null
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-borde bg-panel p-3">
      <Mascota animo={animo} className="size-16 shrink-0" />
      <div className="text-sm" aria-live="polite">
        <p className="m-0 font-titulo font-bold">
          {automatico ? 'Yo me encargo, mira cómo encajo.' : veredicto ? `${veredicto.texto} (${veredicto.nota}/100)` : 'Soy Tito. Encaja sin dejar huecos.'}
        </p>
        {media !== null && <p className="m-0 text-suave">Nota media: {media}</p>}
        {a && (
          <p className="m-0 text-esmalte">
            Plano: {a.lineas} líneas, {a.huecos} huecos, altura máxima {a.alturaMaxima}.
          </p>
        )}
      </div>
    </div>
  )
}
