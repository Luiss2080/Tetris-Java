/** Tarjetas de los cinco modos y elección del rival. */
import { Link } from 'react-router-dom'
import { Segmentos } from '../../componentes/Campos'
import { claseBoton } from '../../componentes/claseBoton'
import { useAjustes } from '../../estado/contexto'
import { NIVELES_IA, type NivelIA } from '../../ia/niveles'
import { MODOS, type Modo } from '../../motor/modos'
import { ICONOS_MODO } from '../../sitio/navegacion'
import { Seccion } from './Seccion'

const TONOS = ['text-brasa', 'text-maiz', 'text-esmalte']

export function Modos() {
  const { ajustes, cambiar } = useAjustes()
  return (
    <Seccion id="modos" fondo="brasas" etiqueta="Cinco modos" titulo="Elige tu" resalte="hornada" texto="Del maratón sin freno a la calma del zen.">
      <ul className="m-0 grid w-full list-none grid-cols-1 gap-4 p-0 sm:grid-cols-6">
        {(Object.keys(MODOS) as Modo[]).map((modo, i) => {
          const Icono = ICONOS_MODO[modo]
          return (
            <li key={modo} style={{ animationDelay: `${i * 80}ms` }} className={`ladrillo alzar cae group flex flex-col items-center gap-3 p-5 text-center ${i < 3 ? 'sm:col-span-2' : 'sm:col-span-3'}`}>
              <span className="arco grid h-20 w-16 place-items-center border-4 border-borde bg-fondo pt-2"><Icono aria-hidden className={`size-8 transition group-hover:scale-125 ${TONOS[i % 3]}`} /></span>
              <h3 className="m-0 text-2xl font-extrabold">{MODOS[modo].nombre}</h3>
              <p className="m-0 grow text-suave">{MODOS[modo].lema}</p>
              <Link to={`/jugar/${modo}`} className={claseBoton((['brasa', 'maiz', 'esmalte'] as const)[i % 3])}>Jugar {MODOS[modo].nombre}</Link>
            </li>
          )
        })}
      </ul>
      <div className="flex ladrillo w-full flex-col items-center gap-3 p-5 text-center">
        <h3 className="m-0 text-2xl font-extrabold">Tu rival en el duelo</h3>
        <Segmentos etiqueta="Nivel del piloto" valor={ajustes.nivelIA} alElegir={(nivelIA) => cambiar({ nivelIA })} opciones={(Object.keys(NIVELES_IA) as NivelIA[]).map((n) => [n, NIVELES_IA[n].nombre])} />
        <p className="m-0 text-suave">{NIVELES_IA[ajustes.nivelIA].detalle}</p>
      </div>
    </Seccion>
  )
}
