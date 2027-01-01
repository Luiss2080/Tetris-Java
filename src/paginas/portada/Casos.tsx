/** Casos de uso por perfil (no son testimonios). */
import { Brain, Bus, Code, GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { claseBoton } from '../../componentes/claseBoton'
import { Seccion } from './Seccion'

const CASOS = [
  { icono: Bus, titulo: 'En una espera corta', texto: 'Ultra dura dos minutos: entra, suma y guarda el teléfono.', ruta: '/jugar/ultra', boton: 'Probar ultra' },
  { icono: Brain, titulo: 'Para despejar la cabeza', texto: 'Zen no tiene final ni prisa; si el muro se llena, se barre.', ruta: '/jugar/zen', boton: 'Entrar a zen' },
  { icono: GraduationCap, titulo: 'En clase de algoritmos', texto: 'El taller muestra cómo una heurística puntúa cada jugada.', ruta: '/#maestro', boton: 'Ver el taller' },
  { icono: Code, titulo: 'Para quien quiere mejorar', texto: 'La pista y la nota por pieza señalan dónde se abrió el hueco.', ruta: '/jugar/maraton', boton: 'Practicar' },
]

export function Casos() {
  return (
    <Seccion id="casos" fondo="brasas" etiqueta="Casos de uso" titulo="Un muro para cada" resalte="momento" texto="Formas de aprovechar Hornada según lo que necesites.">
      <ul className="m-0 grid w-full list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {CASOS.map(({ icono: Icono, titulo, texto, ruta, boton }) => (
          <li key={titulo} className="group flex flex-col items-center gap-3 rounded-3xl border border-borde bg-panel p-5 text-center transition hover:-translate-y-1 hover:border-esmalte hover:shadow-2xl">
            <Icono aria-hidden className="size-10 text-esmalte transition group-hover:scale-125" />
            <h3 className="m-0 text-xl font-extrabold">{titulo}</h3>
            <p className="m-0 grow text-suave">{texto}</p>
            <Link to={ruta} className={`${claseBoton('contorno')} no-underline`}>{boton}</Link>
          </li>
        ))}
      </ul>
    </Seccion>
  )
}
