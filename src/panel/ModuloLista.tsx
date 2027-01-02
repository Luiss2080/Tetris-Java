/** Pantalla común de un módulo: encabezado, cifras, filtros, pestañas, tabla y paginación. */
import { Check, CloudOff, Download, Inbox, Link2, Plus, Printer } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import { claseBoton } from '../componentes/claseBoton'
import type { Fila, Lista } from '../compartido/panel'
import { Cifras } from './Cifras'
import { usePanel } from './contexto'
import { EncabezadoPanel } from './Encabezado'
import { Filtros } from './Filtros'
import { ModalesModulo, type Abierto } from './ModalesModulo'
import type { Modulo } from './modulos'
import { Paginacion } from './Paginacion'
import { Tabla } from './Tabla'
import type { Accion, Definicion } from './tipos'

export function ModuloLista({ modulo, def }: { modulo: Modulo; def: Definicion }) {
  const { permisos, refrescar } = usePanel()
  const [parametros, setParametros] = useSearchParams()
  const consulta = parametros.toString()
  const [version, setVersion] = useState(0)
  const [carga, setCarga] = useState<{ datos?: Lista; error?: string }>({})
  const [abierto, setAbierto] = useState<Abierto | null>(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    let vigente = true
    api<Lista>('GET', `/api/panel/listas/${def.vista}?${consulta}`)
      .then((datos) => vigente && setCarga({ datos }))
      .catch((e) => vigente && setCarga({ error: mensajeDe(e) }))
    return () => {
      vigente = false
    }
  }, [def.vista, consulta, version])

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(''), 3500)
    return () => clearTimeout(espera)
  }, [aviso])

  /** Cambia la dirección; cualquier cambio que no sea de página vuelve a la primera. */
  const cambiar = useCallback((cambios: Record<string, string>) => {
    setParametros((actual) => {
      const nuevo = new URLSearchParams(actual)
      if (!('pagina' in cambios)) nuevo.delete('pagina')
      for (const [k, v] of Object.entries(cambios)) {
        if (v) nuevo.set(k, v)
        else nuevo.delete(k)
      }
      return nuevo
    }, { replace: true })
  }, [setParametros])

  const { datos, error } = carga
  const valores = Object.fromEntries(parametros)
  const pestana = valores.pestana || datos?.pestanas[0]?.id
  const orden = valores.orden ?? ''
  const sentido = valores.sentido ?? 'desc'
  const acciones = def.acciones.filter((a) => permisos.includes(a.permiso))
  const actuar = (a: Accion, fila: Fila) => {
    const r = a.abrir(fila)
    setAbierto('formulario' in r ? { tipo: 'formulario', fila, formulario: r.formulario } : { tipo: 'confirmar', fila, confirmar: r.confirmar })
  }
  const editar = acciones.find((a) => a.nombre === 'Editar')
  const filaVista = abierto?.tipo === 'ver' ? abierto.fila : null
  const alEditar = editar && filaVista && (editar.si?.(filaVista) ?? true) ? () => actuar(editar, filaVista) : undefined
  const copiar = () => navigator.clipboard.writeText(location.href).then(() => setAviso('Enlace copiado.'), () => setAviso('No se pudo copiar el enlace.'))

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPanel modulo={modulo} acciones={<>
        <a href={`/api/panel/exportar/${def.vista}?${consulta}`} download className={`${claseBoton('contorno')} no-underline`}><Download aria-hidden className="size-4" /> CSV</a>
        <Boton onClick={() => void copiar()} aria-label="Copiar enlace" title="Copiar enlace"><Link2 aria-hidden className="size-4" /></Boton>
        <Boton onClick={() => window.print()} aria-label="Imprimir" title="Imprimir"><Printer aria-hidden className="size-4" /></Boton>
        {def.crear && permisos.includes(def.crear.permiso) && (
          <Boton tono="maiz" onClick={() => setAbierto({ tipo: 'formulario', formulario: def.crear!.formulario() })}><Plus aria-hidden className="size-4" /> Crear {def.uno}</Boton>
        )}
      </>} />
      {datos && <Cifras cifras={datos.cifras} />}
      <Filtros campos={def.filtros} valores={valores} alCambiar={cambiar} />
      {datos && (
        <div role="tablist" aria-label="Vistas" className="flex flex-wrap justify-center gap-2 print:hidden">
          {datos.pestanas.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={p.id === pestana} onClick={() => cambiar({ pestana: p.id })} className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${p.id === pestana ? 'border-transparent bg-esmalte text-fondo' : 'border-borde bg-panel text-texto hover:border-maiz'}`}>
              {p.nombre} <span className="rounded-full bg-black/25 px-2 text-xs tabular-nums">{p.total}</span>
            </button>
          ))}
        </div>
      )}
      <section aria-label={modulo.nombre} className="overflow-hidden ladrillo pt-1">
        {!datos && !error && <p role="status" className="p-10 text-center text-suave">Contando ladrillos…</p>}
        {(error || (datos && !datos.filas.length)) && (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            {error ? <CloudOff aria-hidden className="size-12 text-maiz" /> : <Inbox aria-hidden className="size-12 text-maiz" />}
            <p className="m-0">{error ?? `No hay ${modulo.nombre.toLowerCase()} que mostrar con estos filtros.`}</p>
            <Boton onClick={() => { setParametros({}, { replace: true }); setVersion((v) => v + 1) }}>{error ? 'Reintentar' : 'Quitar filtros'}</Boton>
          </div>
        )}
        {datos && datos.filas.length > 0 && (
          <Tabla
            columnas={def.columnas} filas={datos.filas} orden={orden} sentido={sentido} acciones={acciones}
            alOrdenar={(c) => cambiar({ orden: c, sentido: orden === c && sentido === 'asc' ? 'desc' : 'asc' })}
            alVer={(fila) => setAbierto({ tipo: 'ver', fila })} alActuar={actuar}
          />
        )}
        {datos && <Paginacion total={datos.total} pagina={datos.pagina} porPagina={datos.porPagina} alIr={(p) => cambiar({ pagina: String(p) })} alTamano={(n) => cambiar({ porPagina: String(n) })} />}
      </section>
      <p role="status" className={aviso ? 'aparece fixed bottom-4 left-1/2 z-50 m-0 flex -translate-x-1/2 items-center gap-2 rounded-full bg-esmalte px-5 py-3 font-bold text-fondo shadow-2xl' : 'sr-only'}>
        {aviso && <Check aria-hidden className="size-4" />}{aviso}
      </p>
      {abierto && (
        <ModalesModulo def={def} abierto={abierto} alEditar={alEditar} alCerrar={() => setAbierto(null)} alHecho={(texto) => { setAbierto(null); setAviso(texto); setVersion((v) => v + 1); refrescar() }} />
      )}
    </div>
  )
}
