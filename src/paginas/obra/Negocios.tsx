/** Insertable: un colegio o negocio pone el juego en su web con su nombre. */
import { Copy, School, Store } from 'lucide-react'
import { useState } from 'react'
import { Boton } from '../../componentes/Boton'
import { Segmentos } from '../../componentes/Campos'
import { codigoMarco, urlMarco, type Marco } from '../../taller/insertar'
import { Encabezado } from '../Encabezado'

export function Negocios() {
  const [marco, setMarco] = useState<Marco>({ nombre: '', modo: 'ultra' })
  const [copiado, setCopiado] = useState(false)
  const codigo = codigoMarco(marco, location.origin)
  const copiar = () => void navigator.clipboard.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false))
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-10">
      <Encabezado etiqueta="Gratis y sin anuncios" titulo="Pon el horno en" resalte="tu web" texto="Para aulas, ferias y salas de espera. El juego va sin menús ni cuentas y guarda solo en el navegador de quien juega." />
      <div className="grid w-full items-stretch gap-6 md:grid-cols-2">
        <section className="ladrillo flex flex-col items-center gap-4 p-5 text-center">
          <div aria-hidden className="flex gap-4 text-maiz"><School className="flota size-10" /><Store className="flota size-10 text-esmalte" /></div>
          <label className="flex w-full flex-col gap-1 font-bold">
            Nombre que se verá
            <input value={marco.nombre} maxLength={40} placeholder="Unidad Educativa del Sur" onChange={(e) => setMarco({ ...marco, nombre: e.target.value })} className="min-h-11 rounded-lg border border-borde bg-fondo px-3 text-center text-texto" />
          </label>
          <Segmentos etiqueta="Modo del marco" valor={marco.modo} alElegir={(modo) => setMarco({ ...marco, modo })} opciones={[['ultra', 'Ultra'], ['sprint', 'Sprint'], ['zen', 'Zen'], ['maraton', 'Maratón']]} />
          <textarea readOnly aria-label="Código para pegar" value={codigo} rows={5} className="w-full rounded-lg border border-borde bg-fondo p-3 font-mono text-xs text-suave" />
          <Boton tono="brasa" onClick={copiar}><Copy aria-hidden className="size-4" /> {copiado ? 'Código copiado' : 'Copiar código'}</Boton>
        </section>
        <section aria-label="Vista previa" className="ladrillo flex flex-col items-center gap-3 p-4">
          <h2 className="m-0 text-xl font-extrabold">Así se verá</h2>
          <iframe key={urlMarco(marco, location.origin)} src={urlMarco(marco, location.origin)} title="Vista previa del juego insertado" className="h-[34rem] w-full max-w-sm rounded-xl border border-borde" />
        </section>
      </div>
    </div>
  )
}
