/** Recorrido de primer uso: tres pasos antes de la primera partida. Se puede saltar y volver a ver. */
import { Gamepad2, Layers, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { useAjustes } from '../estado/contexto'
import { ORDENES } from '../persistencia/ajustes'
import { Boton } from './Boton'
import { Dialogo } from './Dialogo'
import { nombreTecla } from './formato'

export const CLAVE_TUTORIAL = 'tutorial-visto'

export function Tutorial({ alTerminar }: { alTerminar: () => void }) {
  const { ajustes, almacen } = useAjustes()
  const [paso, setPaso] = useState(0)
  const tecla = (o: keyof typeof ORDENES) => nombreTecla(ajustes.controles[o])
  const PASOS = [
    { titulo: 'Levanta el muro', icono: Layers, texto: 'Encaja las piezas. Cada hilada completa desaparece y suma puntos; cuatro a la vez es una hornada completa.' },
    { titulo: 'Tus manos', icono: Gamepad2, texto: `Mueve con ${tecla('izq')} y ${tecla('der')}, rota con ${tecla('rotar')}, suelta con ${tecla('caida')} y guarda con ${tecla('reserva')}. En el teléfono: toca para rotar y arrastra para mover.` },
    { titulo: 'Si te atascas', icono: Lightbulb, texto: `${tecla('pista')} muestra dónde pondría la pieza el piloto y ${tecla('pausa')} pausa. Con la tecla ? ves todos los atajos.` },
  ]
  const { titulo, icono: Icono, texto } = PASOS[paso]
  const cerrar = () => {
    almacen.guardar(CLAVE_TUTORIAL, true)
    alTerminar()
  }

  return (
    <Dialogo titulo={titulo} alCerrar={cerrar}>
      <Icono aria-hidden className="flota size-14 text-maiz" />
      <p className="m-0">{texto}</p>
      <p className="m-0 text-xs font-bold text-suave">Paso {paso + 1} de {PASOS.length}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Boton onClick={cerrar}>Saltar</Boton>
        {paso > 0 && <Boton onClick={() => setPaso(paso - 1)}>Atrás</Boton>}
        <Boton tono="brasa" data-foco onClick={() => (paso === PASOS.length - 1 ? cerrar() : setPaso(paso + 1))}>{paso === PASOS.length - 1 ? 'A jugar' : 'Siguiente'}</Boton>
      </div>
    </Dialogo>
  )
}
