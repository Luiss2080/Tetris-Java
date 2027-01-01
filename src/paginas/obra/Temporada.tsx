/** Temporada de obra: pase gratuito, encargos del día y alacena. */
import { useState } from 'react'
import { useAjustes } from '../../estado/contexto'
import { diasRestantes, leerXp, nivelDe, temporadaDe } from '../../taller/temporada'
import { Encabezado } from '../Encabezado'
import { Alacena } from './Alacena'
import { Encargos } from './Encargos'
import { Pase } from './Pase'

export function Temporada() {
  const { almacen } = useAjustes()
  const [hoy] = useState(() => new Date())
  const xp = leerXp(almacen, hoy)
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-4 py-10">
      <Encabezado etiqueta={`Quedan ${diasRestantes(hoy)} días`} titulo="Temporada:" resalte={temporadaDe(hoy).nombre} texto="Un pase gratuito: juega, cobra puntos de obra y abre esmaltes y sombreros. No hay compras." />
      <Pase xp={xp} />
      <Encargos almacen={almacen} fecha={hoy} />
      <Alacena nivel={nivelDe(xp)} />
    </div>
  )
}
