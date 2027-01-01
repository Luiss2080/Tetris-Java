/** Clasificación por modo y reto diario, paginada en el servidor. */
import { ChevronLeft, ChevronRight, CloudOff, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import { claseBoton } from '../componentes/claseBoton'
import { Segmentos } from '../componentes/Campos'
import { categoriaValida, INTENTOS_RETO, MODOS_CLASIFICADOS, type Categoria } from '../compartido/reglas'
import { useCuenta } from '../cuenta/contexto'
import { MODOS } from '../motor/modos'
import { Encabezado } from './Encabezado'
import { TablaClasificacion, type FilaTabla } from './TablaClasificacion'

interface Respuesta {
  filas: FilaTabla[]
  total: number
  pagina: number
  porPagina: number
  fecha: string | null
  mia: FilaTabla | null
}

const OPCIONES: [Categoria, string][] = [...MODOS_CLASIFICADOS.map((m): [Categoria, string] => [m, MODOS[m].nombre]), ['reto', 'Reto diario']]

export function Clasificacion() {
  const { usuario } = useCuenta()
  const [parametros, setParametros] = useSearchParams()
  const pedido = parametros.get('tabla') ?? ''
  const categoria: Categoria = categoriaValida(pedido) ? pedido : 'maraton'
  const pagina = Math.max(1, Number(parametros.get('pagina')) || 1)
  const [reto, setReto] = useState<{ titulo: string | null; nota: string; abierto: boolean }>()
  useEffect(() => {
    if (categoria === 'reto') api<NonNullable<typeof reto>>('GET', '/api/reto').then(setReto).catch(() => {})
  }, [categoria])
  const clave = `${categoria}|${pagina}|${usuario?.id ?? 0}`
  const [carga, setCarga] = useState<{ clave: string; datos?: Respuesta; error?: string }>({ clave: '' })

  useEffect(() => {
    let vigente = true
    api<Respuesta>('GET', `/api/clasificacion/${categoria}?pagina=${pagina}`)
      .then((datos) => vigente && setCarga({ clave, datos }))
      .catch((e) => vigente && setCarga({ clave, error: mensajeDe(e) }))
    return () => {
      vigente = false
    }
  }, [categoria, pagina, clave])

  const { datos, error } = carga.clave === clave ? carga : {}
  const paginas = datos ? Math.max(1, Math.ceil(datos.total / datos.porPagina)) : 1
  const ir = (tabla: Categoria, p = 1) => setParametros({ tabla, pagina: String(p) }, { replace: true })
  const jugar = categoria === 'reto' ? '/jugar/reto' : `/jugar/${categoria}`

  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-4xl flex-col items-center gap-5 px-4 py-8">
      <Encabezado etiqueta="Partidas comprobadas en el servidor" titulo="Los muros más" resalte="altos" texto="La mejor marca de cada jugador. En sprint gana el menor tiempo; en duelo solo cuentan las victorias." />
      <Segmentos etiqueta="Tabla" valor={categoria} alElegir={(c) => ir(c)} opciones={OPCIONES} />
      {categoria === 'reto' && <p className="m-0 text-center text-sm text-suave">Reto del {datos?.fecha?.split('-').reverse().join('/') ?? 'día'}: dos minutos, las mismas piezas para todos y {INTENTOS_RETO} intentos.</p>}
      {categoria === 'reto' && reto && (reto.titulo || !reto.abierto) && (
        <p className="m-0 rounded-2xl border border-maiz px-4 py-2 text-center text-sm">
          <b>{reto.titulo ?? 'Reto de hoy'}</b>{reto.nota && ` · ${reto.nota}`}{!reto.abierto && ' · Hoy está cerrado.'}
        </p>
      )}
      {!datos && !error && <p role="status" className="py-10 text-suave">Contando ladrillos…</p>}
      {(error || (datos && !datos.filas.length)) && (
        <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-dashed border-borde p-8 text-center">
          {error ? <CloudOff aria-hidden className="size-12 text-maiz" /> : <Trophy aria-hidden className="size-12 text-maiz" />}
          <p className="m-0">{error ?? 'Todavía nadie dejó su marca aquí.'}</p>
          <Link to={jugar} className={`${claseBoton('brasa')} no-underline`}>Jugar</Link>
        </div>
      )}
      {datos && datos.filas.length > 0 && (
        <>
          <TablaClasificacion filas={datos.filas} mio={usuario?.id} />
          <nav aria-label="Páginas" className="flex flex-wrap items-center justify-center gap-3">
            <Boton disabled={pagina <= 1} onClick={() => ir(categoria, pagina - 1)}><ChevronLeft aria-hidden className="size-4" /> Anterior</Boton>
            <span className="text-sm tabular-nums">Página {pagina} de {paginas} · {datos.total} jugadores</span>
            <Boton disabled={pagina >= paginas} onClick={() => ir(categoria, pagina + 1)}>Siguiente <ChevronRight aria-hidden className="size-4" /></Boton>
          </nav>
          <p className="m-0 text-center font-bold text-maiz">
            {datos.mia ? `Tu puesto: ${datos.mia.puesto}` : usuario ? 'Aún no tienes marca en esta tabla.' : <Link to="/ingresar" className="text-maiz">Entra para aparecer en la tabla</Link>}
          </p>
          <Link to={jugar} className={`${claseBoton('brasa')} no-underline`}>Subir en la tabla</Link>
        </>
      )}
    </div>
  )
}
