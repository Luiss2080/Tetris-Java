/** Pieza interactiva: elige una forma y el piloto enseña dónde la pondría. */
import { useState } from 'react'
import { Segmentos } from '../../componentes/Campos'
import { TIPOS, type Tipo } from '../../motor/piezas'
import { consultar, MUROS } from './consulta'
import { Muro } from './Muro'
import { Seccion } from './Seccion'

export function Maestro() {
  const [muro, setMuro] = useState(0)
  const [tipo, setTipo] = useState<Tipo>('I')
  const [puesto, setPuesto] = useState(0)
  const opinion = consultar(MUROS[muro], tipo, puesto)
  const cifras = opinion ? [['Hiladas que completa', opinion.analisis.lineas], ['Huecos que quedan', opinion.analisis.huecos], ['Altura máxima', opinion.analisis.alturaMaxima], ['Desnivel', opinion.analisis.irregularidad]] : []

  return (
    <Seccion id="maestro" fondo="azulejo" etiqueta="Taller" titulo="Pregúntale al" resalte="maestro" texto="Elige un muro y una forma. El piloto marca su jugada y te dice qué queda después. Compárala con la segunda y la peor.">
      <div className="grid w-full items-stretch gap-4 md:grid-cols-2">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-borde bg-panel p-5 text-center">
          <Segmentos etiqueta="Muro" valor={muro} alElegir={setMuro} opciones={[[0, 'Escalera'], [1, 'Pozo'], [2, 'Desordenado']]} />
          <Segmentos etiqueta="Forma" valor={tipo} alElegir={setTipo} opciones={TIPOS.map((t) => [t, t])} />
          <Segmentos etiqueta="Jugada" valor={puesto} alElegir={setPuesto} opciones={[[0, 'La mejor'], [1, 'La segunda'], [99, 'La peor']]} />
          <dl className="m-0 grid w-full grow grid-cols-2 gap-2">
            {cifras.map(([nombre, valor]) => (
              <div key={nombre} className="flex flex-col-reverse justify-center rounded-2xl border border-borde bg-fondo p-3">
                <dt className="text-xs text-suave">{nombre}</dt>
                <dd className="m-0 font-titulo text-3xl font-extrabold text-maiz">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid place-items-center rounded-3xl border border-borde bg-panel p-5">
          <Muro rejilla={MUROS[muro]} pieza={opinion?.pieza} desde={10} etiqueta="Jugada propuesta" className="w-full max-w-72" />
        </div>
      </div>
    </Seccion>
  )
}
