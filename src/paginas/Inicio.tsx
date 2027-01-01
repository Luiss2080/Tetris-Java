/** Portada de Hornada. */
import { Casos } from './portada/Casos'
import { Cierre } from './portada/Cierre'
import { Cinta } from './portada/Cinta'
import { Hero } from './portada/Hero'
import { Maestro } from './portada/Maestro'
import { Modos } from './portada/Modos'
import { Preguntas } from './portada/Preguntas'
import { Puntos } from './portada/Puntos'

export function Inicio() {
  return (
    <>
      <Hero />
      <Cinta />
      <Modos />
      <Maestro />
      <Puntos />
      <Casos />
      <Preguntas />
      <Cierre />
    </>
  )
}
