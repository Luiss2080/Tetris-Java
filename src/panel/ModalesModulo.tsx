/** Ver, formulario (crear y editar) y confirmación, armados con la definición del módulo. */
import { Check, Eye, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import type { Fila } from '../compartido/panel'
import { CamposForm } from './CamposForm'
import { Modal } from './Modal'
import type { Borrado, Definicion, Ficha, Formulario } from './tipos'

export type Abierto =
  | { tipo: 'ver'; fila: Fila }
  | { tipo: 'formulario'; fila?: Fila; formulario: Formulario }
  | { tipo: 'confirmar'; fila: Fila; confirmar: Borrado }

interface Props {
  def: Definicion
  abierto: Abierto
  alCerrar: () => void
  /** Se llama al guardar o borrar, con el aviso que se muestra. */
  alHecho: (aviso: string) => void
  /** Pasa del detalle al formulario, si el módulo y los permisos lo permiten. */
  alEditar?: () => void
}

function useEnviar(accion: () => Promise<unknown>, alHecho: () => void) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const enviar = async (e?: FormEvent) => {
    e?.preventDefault()
    setEnviando(true)
    setError('')
    try {
      await accion()
      alHecho()
    } catch (fallo) {
      setError(mensajeDe(fallo))
      setEnviando(false)
    }
  }
  return { enviando, error, enviar }
}

const Fallo = ({ texto }: { texto: string }) => (texto ? <p role="alert" className="m-0 rounded-xl border border-brasa p-2 text-center text-sm font-bold">{texto}</p> : null)

function ModalVer({ def, fila, alCerrar, alEditar }: { def: Definicion; fila: Fila; alCerrar: () => void; alEditar?: () => void }) {
  const [datos, setDatos] = useState<unknown>(null)
  const url = def.detalle?.url(fila)
  useEffect(() => {
    if (url) api<unknown>('GET', url).then(setDatos).catch(() => {})
  }, [url])
  return (
    <Modal ficha={def.ficha(fila)} titulo={`Detalle de ${def.uno}`} icono={Eye} alCerrar={alCerrar} pie={<>{alEditar && <Boton tono="maiz" onClick={alEditar}><Pencil aria-hidden className="size-4" /> Editar</Boton>}<Boton onClick={alCerrar} data-foco>Cerrar</Boton></>}>
      <dl className="m-0 grid gap-2 sm:grid-cols-2">
        {def.cuerpo(fila).map(([n, v], i, todos) => (
          <div key={n} className={`rounded-xl border border-borde bg-fondo p-3 text-center ${i === todos.length - 1 && i % 2 === 0 ? 'sm:col-span-2' : ''}`}>
            <dt className="text-xs font-bold uppercase text-suave">{n}</dt>
            <dd className="m-0 break-words font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      {def.detalle && (datos ? def.detalle.pintar(datos) : <p role="status" className="m-0 text-center text-sm text-suave">Revisando…</p>)}
    </Modal>
  )
}

function ModalFormulario({ def, fila, formulario, alCerrar, alHecho }: Omit<Props, 'abierto'> & { fila?: Fila; formulario: Formulario }) {
  const [valores, setValores] = useState(formulario.inicial)
  const { enviando, error, enviar } = useEnviar(() => formulario.enviar(valores), () => alHecho('Cambios guardados.'))
  const ficha: Ficha = fila ? def.ficha(fila) : { titulo: formulario.titulo, destacado: ['Registro', 'Nuevo'], datos: [['Módulo', def.uno], ['Campos', String(formulario.campos.length)]] }
  return (
    <Modal
      ficha={ficha} titulo={formulario.titulo} icono={def.icono} alCerrar={alCerrar} alEnviar={(e) => void enviar(e)}
      pie={<><Boton onClick={alCerrar}>Cancelar</Boton><Boton tono="maiz" type="submit" disabled={enviando}><Check aria-hidden className="size-4" />{enviando ? 'Guardando…' : formulario.boton}</Boton></>}
    >
      <CamposForm campos={formulario.campos} valores={valores} alCambiar={setValores} />
      <Fallo texto={error} />
    </Modal>
  )
}

function ModalConfirmar({ def, fila, confirmar, alCerrar, alHecho }: Omit<Props, 'abierto'> & { fila: Fila; confirmar: Borrado }) {
  const { enviando, error, enviar } = useEnviar(confirmar.enviar, () => alHecho('Listo, se aplicó el cambio.'))
  return (
    <Modal
      ficha={def.ficha(fila)} titulo={confirmar.pregunta} icono={Trash2} alCerrar={alCerrar} peligro
      pie={<><Boton onClick={alCerrar} data-foco>Cancelar</Boton><Boton tono="brasa" disabled={enviando} onClick={() => void enviar()}>{enviando ? 'Un momento…' : confirmar.boton}</Boton></>}
    >
      <p className="m-0 rounded-2xl border border-dashed border-brasa p-4 text-center">{confirmar.aviso}</p>
      <Fallo texto={error} />
    </Modal>
  )
}

export function ModalesModulo({ def, abierto, alCerrar, alHecho, alEditar }: Props) {
  if (abierto.tipo === 'ver') return <ModalVer def={def} fila={abierto.fila} alCerrar={alCerrar} alEditar={alEditar} />
  const comunes = { def, alCerrar, alHecho }
  return abierto.tipo === 'formulario'
    ? <ModalFormulario {...comunes} fila={abierto.fila} formulario={abierto.formulario} />
    : <ModalConfirmar {...comunes} fila={abierto.fila} confirmar={abierto.confirmar} />
}
