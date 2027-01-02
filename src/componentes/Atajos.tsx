/** Lista de atajos con las teclas que tiene configuradas el jugador. */
import { useAjustes } from '../estado/contexto'
import { ORDENES, type Orden } from '../persistencia/ajustes'
import { Boton } from './Boton'
import { Dialogo } from './Dialogo'
import { nombreTecla } from './formato'

export function Atajos({ alCerrar, alTutorial }: { alCerrar: () => void; alTutorial: () => void }) {
  const { ajustes } = useAjustes()
  const filas: [string, string][] = [
    ...(Object.keys(ORDENES) as Orden[]).map((o): [string, string] => [ORDENES[o], nombreTecla(ajustes.controles[o])]),
    ['Reiniciar (en pausa)', 'R'],
    ['Estos atajos', '?'],
  ]
  return (
    <Dialogo titulo="Atajos" alCerrar={alCerrar}>
      <dl className="m-0 w-full text-sm">
        {filas.map(([n, t]) => (
          <div key={n} className="flex justify-between gap-3 border-b border-borde py-1">
            <dt className="text-left">{n}</dt>
            <dd className="m-0"><kbd className="rounded-md border border-borde bg-fondo px-2 font-bold">{t}</kbd></dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-center gap-2">
        <Boton onClick={alTutorial}>Ver el tutorial</Boton>
        <Boton tono="esmalte" data-foco onClick={alCerrar}>Entendido</Boton>
      </div>
    </Dialogo>
  )
}
