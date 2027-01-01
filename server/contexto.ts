/** Lo que comparten las rutas. */
import type { Config } from './config'
import type { Correo } from './correo'
import type { Base } from './db/conexion'
import type { Sesiones } from './servicios/sesiones'

export interface Contexto {
  config: Config
  base: Base
  correo: Correo
  sesiones: Sesiones
  ahora: () => number
}
