/** Datos de demostración: cuentas marcadas como demo y partidas jugadas de verdad con el motor. */
import { jugarBot } from '../../src/compartido/bot'
import type { Rol } from '../../src/compartido/cuentas'
import { fusionar, limpiarProgreso, type Progreso } from '../../src/compartido/fusion'
import { modoDe, MODOS_CLASIFICADOS, type Categoria } from '../../src/compartido/reglas'
import { verificarPartida } from '../../src/compartido/verificar'
import { leerConfig } from '../config'
import { cifrarClave } from '../seguridad/claves'
import { fechaReto, semillaReto } from '../servicios/reto'
import { abrirBase } from './conexion'
import { migrar } from './migrar'

const DOMINIO = 'demo.hornada.test'
const CUENTAS: [string, string, Rol][] = [
  ['Demo Admin', 'admin', 'administrador'],
  ['Demo Moderadora', 'moderacion', 'moderador'],
  ['Demo Jugador', 'jugador', 'jugador'],
  ['Mariela de Equipetrol', 'mariela', 'jugador'],
  ['Rodrigo del Urubó', 'rodrigo', 'jugador'],
  ['Carla de La Ramada', 'carla', 'jugador'],
  ['Diego del Plan 3000', 'diego', 'jugador'],
  ['Ana de Las Palmas', 'ana', 'jugador'],
  ['Luis de Los Pozos', 'luis', 'jugador'],
]

const config = leerConfig()
if (config.produccion) throw new Error('db:demo no se ejecuta en producción.')
if (!config.claveDemo) throw new Error('Falta DEMO_CLAVE. Ejecuta: npm run db:crear')
const base = abrirBase(config.db)
await migrar(base)

// Solo se reemplazan las cuentas de demostración; las reales no se tocan.
await base.ejecutar('DELETE FROM usuarios WHERE es_demo = 1')
const clave = await cifrarClave(config.claveDemo)
const hoy = Date.now()
let partidas = 0

for (const [indice, [nombre, alias, rol]] of CUENTAS.entries()) {
  const { insertId } = await base.ejecutar('INSERT INTO usuarios (nombre, correo, clave_hash, rol, es_demo) VALUES (?, ?, ?, ?, 1)', [
    nombre, `${alias}@${DOMINIO}`, clave, rol,
  ])
  let progreso: Progreso = limpiarProgreso({})
  const categorias: Categoria[] = [...MODOS_CLASIFICADOS, 'reto']
  for (const [j, categoria] of categorias.entries()) {
    const creado = new Date(hoy - ((indice * 2 + j) % 12) * 86_400_000 - (indice + 1) * 600_000)
    const fecha = categoria === 'reto' ? fechaReto(hoy) : null
    const semilla = fecha ? semillaReto(config.secreto, fecha) : 7000 + indice * 10 + j
    const modo = modoDe(categoria)
    // Cada cuenta tiene su propio nivel: colocan más o menos piezas a distinto ritmo.
    const piezas = modo === 'sprint' ? 400 : 22 + ((indice * 13 + j * 5) % 60)
    const envio = jugarBot(modo, semilla, { piezas, ritmo: 5 + ((indice * 3 + j) % 7) })
    const r = verificarPartida(modo, semilla, envio)
    await base.ejecutar(
      `INSERT INTO puntuaciones (usuario_id, categoria, reto_fecha, semilla, puntos, lineas, piezas, tiempo_ms, nivel, ganada, repeticion, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [insertId, categoria, fecha, semilla, r.puntos, r.lineas, r.piezas, r.tiempoMs, r.nivel, r.ganada, JSON.stringify(envio), fecha ? new Date(hoy - (indice + 1) * 60_000) : creado],
    )
    partidas++
    progreso = fusionar(progreso, limpiarProgreso({
      records: modo === 'sprint' && !r.ganada ? {} : { [modo]: [{ puntos: r.puntos, lineas: r.lineas, tiempoMs: r.tiempoMs, nivel: r.nivel, fecha: creado.toISOString() }] },
    }))
    const e = progreso.estadisticas
    e.partidas++
    e.lineas += r.lineas
    e.piezas += r.piezas
    e.cuartetos += r.cuartetos
    e.tiempoMs += r.tiempoMs
    e.reservas += r.reservas
    e.mejorCombo = Math.max(e.mejorCombo, r.mejorCombo)
    e.mejorPuntos = Math.max(e.mejorPuntos, r.puntos)
    if (modo === 'sprint' && r.ganada) e.mejorSprintMs = r.tiempoMs
    if (modo === 'duelo') e[r.ganada ? 'duelosGanados' : 'duelosPerdidos']++
  }
  await base.ejecutar('INSERT INTO progresos (usuario_id, datos) VALUES (?, ?)', [insertId, JSON.stringify(progreso)])
}
// Calendario y sellos de muestra: no pisan lo que ya se haya creado desde el panel.
const RETOS = [['Reto de la primera hornada', 'Dos minutos para levantar el muro.'], ['Muro sin huecos', 'Gana quien mejor acomoda.'], ['Hora del cafecito', 'Una partida corta para la tarde.'], ['Sábado de cuartetos', 'Guarda la barra larga.']]
for (const [i, [titulo, nota]] of RETOS.entries()) {
  await base.ejecutar('INSERT IGNORE INTO retos (fecha, titulo, nota) VALUES (?, ?, ?)', [fechaReto(hoy + i * 86_400_000), titulo, nota])
}
const SELLOS: [string, string, string, number][] = [['Albañil constante', 'Juega cinco partidas.', 'partidas', 5], ['Pared larga', 'Completa 30 líneas en total.', 'lineas', 30], ['Buen acopio', 'Coloca 200 piezas.', 'piezas', 200]]
for (const sello of SELLOS) await base.ejecutar('INSERT IGNORE INTO logros (nombre, detalle, metrica, meta) VALUES (?, ?, ?, ?)', sello)
const OBRAS: [string, string, number, number, number, number][] = [['Patio de Equipetrol', 'lineas', 10, 180, 2, 2], ['Vereda del mercado', 'puntos', 2500, 200, 3, 0]]
for (const obra of OBRAS) await base.ejecutar('INSERT IGNORE INTO obras (nombre, tipo, valor, segundos, gravedad, escombro) VALUES (?, ?, ?, ?, ?, ?)', obra)
await base.cerrar()
console.log(`Demostración lista: ${CUENTAS.length} cuentas y ${partidas} partidas verificadas.`)
