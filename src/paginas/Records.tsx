import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { claseBoton } from '../componentes/claseBoton'
import { Segmentos } from '../componentes/Campos'
import { numero, tiempo } from '../componentes/formato'
import { useAjustes } from '../estado/contexto'
import { MODOS, type Modo } from '../motor/modos'
import { leerEstadisticas } from '../persistencia/progreso'
import { leerRecords } from '../persistencia/records'
import { Encabezado } from './Encabezado'

export function Records() {
  const { almacen } = useAjustes()
  const [modo, setModo] = useState<Modo>('maraton')
  const lista = leerRecords(almacen, modo)
  const e = leerEstadisticas(almacen)
  const cifras: [string, string][] = [
    ['Partidas', numero(e.partidas)],
    ['Líneas', numero(e.lineas)],
    ['Piezas', numero(e.piezas)],
    ['Hornadas completas', numero(e.cuartetos)],
    ['Tiempo jugado', tiempo(e.tiempoMs)],
    ['Mejor racha', numero(e.mejorCombo)],
    ['Duelos', `${e.duelosGanados} ganados / ${e.duelosPerdidos} perdidos`],
    ['Nota media', e.piezasCalificadas ? String(Math.round(e.sumaNotas / e.piezasCalificadas)) : 'Sin piezas'],
  ]
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-8">
      <Encabezado etiqueta="Guardado en este equipo" titulo="Tus mejores" resalte="muros" texto="Los diez mejores resultados de cada modo y las cifras de todo lo que llevas construido." />
      <Segmentos etiqueta="Modo" valor={modo} alElegir={setModo} opciones={(Object.keys(MODOS) as Modo[]).map((m) => [m, MODOS[m].nombre])} />
      {lista.length ? (
        <div className="w-full overflow-x-auto rounded-2xl border border-borde bg-panel">
          <table className="w-full border-collapse text-center tabular-nums">
            <thead>
              <tr className="text-suave">{['Puesto', 'Puntos', 'Líneas', 'Tiempo', 'Fecha'].map((t) => <th key={t} className="p-2">{t}</th>)}</tr>
            </thead>
            <tbody>
              {lista.map((r, i) => (
                <tr key={i} className="border-t border-borde">
                  <td className="p-2 font-titulo font-extrabold text-maiz">{i + 1}</td>
                  <td>{numero(r.puntos)}</td>
                  <td>{r.lineas}</td>
                  <td>{tiempo(r.tiempoMs)}</td>
                  <td>{new Date(r.fecha).toLocaleDateString('es-BO')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-dashed border-borde p-8 text-center">
          <Trophy aria-hidden className="size-12 text-maiz" />
          <p className="m-0">Todavía no hay marcas en {MODOS[modo].nombre}.</p>
          <Link to={`/jugar/${modo}`} className={claseBoton('brasa')}>Levantar el primer muro</Link>
        </div>
      )}
      <dl className="m-0 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        {cifras.map(([n, v]) => (
          <div key={n} className="rounded-2xl border border-borde bg-panel p-3 text-center">
            <dt className="text-sm text-suave">{n}</dt>
            <dd className="m-0 font-titulo text-xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
