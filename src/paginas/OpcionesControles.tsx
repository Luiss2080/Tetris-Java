import { useEffect, useState } from 'react'
import { useAvisar } from '../avisos/contexto'
import { Boton } from '../componentes/Boton'
import { Deslizador } from '../componentes/Campos'
import { nombreTecla } from '../componentes/formato'
import { useAjustes } from '../estado/contexto'
import { AJUSTES_BASE, ORDENES, reasignar, type Orden } from '../persistencia/ajustes'

export function OpcionesControles() {
  const { ajustes, cambiar } = useAjustes()
  const avisar = useAvisar()
  const [esperando, setEsperando] = useState<Orden | null>(null)

  useEffect(() => {
    if (!esperando) return
    const tecla = (e: KeyboardEvent) => {
      e.preventDefault()
      if (e.code !== 'Escape' && e.code !== 'Tab') cambiar({ controles: reasignar(ajustes.controles, esperando, e.code) })
      setEsperando(null)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [esperando, ajustes.controles, cambiar])

  return (
    <>
      <ul className="m-0 grid list-none gap-2 p-0">
        {(Object.keys(ORDENES) as Orden[]).map((orden) => (
          <li key={orden} className="flex items-center justify-between gap-2">
            <span>{ORDENES[orden]}</span>
            <Boton tono={esperando === orden ? 'maiz' : 'contorno'} onClick={() => setEsperando(orden)} aria-label={`Cambiar tecla de ${ORDENES[orden]}`} className="min-w-36 text-sm">
              {esperando === orden ? 'Pulsa una tecla' : nombreTecla(ajustes.controles[orden])}
            </Boton>
          </li>
        ))}
      </ul>
      <Deslizador titulo="Demora antes de repetir" valor={ajustes.demora} min={60} max={300} paso={10} formato={(v) => `${v} ms`} alCambiar={(demora) => cambiar({ demora })} />
      <Deslizador titulo="Intervalo de repetición" valor={ajustes.repeticion} min={15} max={120} paso={5} formato={(v) => `${v} ms`} alCambiar={(repeticion) => cambiar({ repeticion })} />
      <Boton
        onClick={() => {
          const { controles, demora, repeticion } = ajustes
          cambiar({ controles: AJUSTES_BASE.controles, demora: AJUSTES_BASE.demora, repeticion: AJUSTES_BASE.repeticion })
          avisar('Controles restaurados.', () => cambiar({ controles, demora, repeticion }))
        }}
      >
        Restaurar controles
      </Boton>
      <p className="m-0 text-sm text-suave">En pantalla táctil: toca para rotar, arrastra para mover, desliza rápido hacia abajo para soltar y hacia arriba para guardar.</p>
    </>
  )
}
