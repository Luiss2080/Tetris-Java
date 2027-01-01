/** Gráficos propios: hiladas de ladrillos por día y reparto de partidas por modo. Un solo tono. */
import { ChartColumn, Table2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/cliente'
import type { Graficos as Datos } from '../compartido/panel'
import { dia, modo, num } from './formato'
import { MiniModo } from './Adornos'

type Medida = 'partidas' | 'lineas'
const PESTANA = 'min-h-9 cursor-pointer rounded-full border border-borde bg-fondo px-3 text-sm font-bold text-texto aria-pressed:border-transparent aria-pressed:bg-maiz aria-pressed:text-fondo'

function Actividad({ dias }: { dias: Datos['dias'] }) {
  const [medida, setMedida] = useState<Medida>('partidas')
  const [tabla, setTabla] = useState(false)
  const [sobre, setSobre] = useState<number | null>(null)
  const tope = Math.max(1, ...dias.map((d) => d[medida]))
  const total = dias.reduce((n, d) => n + d[medida], 0)
  const nombre = medida === 'partidas' ? 'Partidas' : 'Líneas'
  const visto = sobre === null ? null : dias[sobre]
  return (
    <section aria-label="Actividad de catorce días" className="ladrillo flex flex-col gap-3 p-4 text-center">
      <h2 className="m-0 text-xl font-extrabold">Cómo va la obra</h2>
      <div className="flex flex-wrap justify-center gap-2">
        {(['partidas', 'lineas'] as Medida[]).map((m) => <button key={m} type="button" aria-pressed={m === medida} onClick={() => setMedida(m)} className={PESTANA}>{m === 'partidas' ? 'Partidas' : 'Líneas'}</button>)}
        <button type="button" aria-pressed={tabla} onClick={() => setTabla((t) => !t)} className={PESTANA}>
          {tabla ? <ChartColumn aria-hidden className="inline size-4" /> : <Table2 aria-hidden className="inline size-4" />} {tabla ? 'Ver gráfico' : 'Ver tabla'}
        </button>
      </div>
      <p role="status" className="m-0 text-sm text-suave">{visto ? `${dia(visto.fecha)}: ${num(visto[medida])} ${nombre.toLowerCase()}` : `${num(total)} ${nombre.toLowerCase()} en 14 días · máximo ${num(tope)} en un día`}</p>
      {tabla ? (
        <div className="max-h-48 overflow-y-auto">
          <table className="w-full text-sm"><thead><tr><th>Día</th><th>{nombre}</th></tr></thead>
            <tbody>{dias.map((d) => <tr key={d.fecha} className="border-t border-borde"><td>{dia(d.fecha)}</td><td className="tabular-nums">{num(d[medida])}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="flex h-48 items-stretch gap-1" onPointerLeave={() => setSobre(null)}>
          {dias.map((d, i) => (
            <button key={d.fecha} type="button" aria-label={`${dia(d.fecha)}: ${d[medida]} ${nombre.toLowerCase()}`} onPointerEnter={() => setSobre(i)} onFocus={() => setSobre(i)} className="group flex min-w-0 flex-1 cursor-pointer flex-col justify-end gap-1 border-0 bg-transparent p-0">
              <span style={{ height: `${(d[medida] / tope) * 85}%`, animationDelay: `${i * 35}ms` }} className="cae w-full rounded-t bg-[repeating-linear-gradient(to_top,var(--esmalte)_0_10px,transparent_10px_12px)] group-hover:brightness-125" />
              <span className="border-t-2 border-borde pt-0.5 text-[10px] tabular-nums text-suave">{d.fecha.slice(8)}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function Reparto({ modos }: { modos: Datos['modos'] }) {
  const tope = Math.max(1, ...modos.map((m) => m.partidas))
  return (
    <section aria-label="Partidas por modo" className="ladrillo flex flex-col gap-3 p-4 text-center">
      <h2 className="m-0 text-xl font-extrabold">Qué se juega</h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {modos.map((m) => (
          <li key={m.categoria} className="grid grid-cols-[2rem_1fr] items-center gap-2 text-left">
            <MiniModo modo={m.categoria} />
            <div>
              <div className="flex justify-between gap-2 text-sm font-bold"><span>{modo(m.categoria)}</span><span className="tabular-nums">{num(m.partidas)}</span></div>
              <div className="h-3 rounded-r bg-fondo"><div className="h-full rounded-r bg-esmalte" style={{ width: `${(m.partidas / tope) * 100}%` }} /></div>
              <div className="text-xs text-suave">Mejor: {num(m.mejor)} puntos</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Graficos() {
  const [datos, setDatos] = useState<Datos>()
  useEffect(() => {
    api<Datos>('GET', '/api/panel/graficos').then(setDatos).catch(() => {})
  }, [])
  if (!datos) return null
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[3fr_2fr]">
      <Actividad dias={datos.dias} />
      <Reparto modos={datos.modos} />
    </div>
  )
}
