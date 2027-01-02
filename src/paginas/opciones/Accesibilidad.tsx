import { Segmentos, Campo, Interruptor } from '../../componentes/Campos'
import { useAjustes } from '../../estado/contexto'
import { Grupo } from './Grupo'

export function Accesibilidad() {
  const { ajustes: a, cambiar } = useAjustes()
  return (
    <Grupo titulo="Accesibilidad">
      <Campo titulo="Tamaño del texto">
        <Segmentos etiqueta="Tamaño del texto" valor={a.escala} alElegir={(escala) => cambiar({ escala })} opciones={[[100, 'Normal'], [112, 'Grande'], [125, 'Muy grande']]} />
      </Campo>
      <Interruptor titulo="Alto contraste" activo={a.contraste} alCambiar={(contraste) => cambiar({ contraste })} />
      <Interruptor titulo="Colores para daltonismo" activo={a.daltonismo} alCambiar={(daltonismo) => cambiar({ daltonismo })} />
      <Interruptor titulo="Reducir el movimiento" activo={a.quieto} alCambiar={(quieto) => cambiar({ quieto })} />
      <Interruptor titulo="Vibrar al completar hiladas" activo={a.vibracion} alCambiar={(vibracion) => cambiar({ vibracion })} />
      <p className="m-0 text-center text-sm text-suave">La vibración depende del teléfono y del navegador. El sistema operativo también puede pedir menos movimiento.</p>
    </Grupo>
  )
}
