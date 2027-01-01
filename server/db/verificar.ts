/** Comprueba que la base esté coherente: migraciones, cuentas por rol y marcas que se reproducen igual. */
import { categoriaValida, modoDe, type Categoria } from '../../src/compartido/reglas'
import { verificarPartida, type Envio } from '../../src/compartido/verificar'
import { leerConfig } from '../config'
import { abrirBase } from './conexion'
import { aplicadas, archivosMigracion } from './migrar'

const config = leerConfig()
const base = abrirBase(config.db)
const fallos: string[] = []

const hechas = await aplicadas(base)
for (const m of archivosMigracion()) if (!hechas.includes(m)) fallos.push(`Falta la migración ${m}`)

const roles = await base.filas<{ rol: string; n: number }>('SELECT rol, COUNT(*) AS n FROM usuarios GROUP BY rol')
for (const rol of ['jugador', 'moderador', 'administrador']) if (!roles.some((r) => r.rol === rol)) fallos.push(`No hay ninguna cuenta de ${rol}`)

const marcas = await base.filas<{ id: number; categoria: Categoria; semilla: number; puntos: number; lineas: number; repeticion: string }>(
  'SELECT id, categoria, semilla, puntos, lineas, repeticion FROM puntuaciones',
)
for (const m of marcas) {
  try {
    if (!categoriaValida(m.categoria)) throw new Error('categoría desconocida')
    const r = verificarPartida(modoDe(m.categoria), m.semilla, JSON.parse(m.repeticion) as Envio)
    if (r.puntos !== m.puntos || r.lineas !== m.lineas) fallos.push(`La marca ${m.id} no coincide con su repetición`)
  } catch (error) {
    fallos.push(`La marca ${m.id} no se reproduce: ${(error as Error).message}`)
  }
}
await base.cerrar()

if (fallos.length) {
  console.error(fallos.join('\n'))
  process.exit(1)
}
console.log(`Base correcta: ${hechas.length} migraciones, ${marcas.length} marcas reproducidas.`)
