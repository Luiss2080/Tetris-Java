/** Lo que Tito sabe, sacado de las reglas y de lo guardado en este equipo. Sin DOM. */
import { nombreTecla, numero, tiempo } from '../componentes/formato'
import { NIVELES_IA } from '../ia/niveles'
import { PUNTOS } from '../motor/juego'
import { MODOS, msPorFila, type Modo } from '../motor/modos'
import { ORDENES, type Ajustes, type Orden } from '../persistencia/ajustes'
import type { Almacen } from '../persistencia/almacen'
import { conseguidos, leerEstadisticas, LOGROS } from '../persistencia/progreso'
import { leerRecords } from '../persistencia/records'
import { normalizar } from '../sitio/buscar'
import { corregir } from './corregir'
import { PREGUNTAS } from '../sitio/preguntas'
import type { Opcion, Respuesta } from './tipos'

export interface Fuente {
  ajustes: Ajustes
  almacen: Almacen
}

export const TEMAS: Opcion[] = [
  { etiqueta: 'Los modos', valor: 'qué modos hay' },
  { etiqueta: 'El piloto', valor: 'cómo decide el piloto' },
  { etiqueta: 'Controles', valor: 'controles' },
  { etiqueta: 'Puntos', valor: 'cómo se puntúa' },
  { etiqueta: 'Mis récords', valor: 'mis récords' },
  { etiqueta: 'Qué modo me toca', valor: 'guia:inicio' },
]

export const SALUDO: Respuesta = {
  texto: 'Hola, soy Tito, el hornero. Pregúntame por los modos, el piloto, los controles o tus récords.',
  opciones: TEMAS,
}

const MODOS_ID = Object.keys(MODOS) as Modo[]

function modos(): Respuesta {
  return {
    texto: MODOS_ID.map((m) => `${MODOS[m].nombre}: ${MODOS[m].lema}`).join('\n'),
    enlaces: MODOS_ID.map((m) => ({ etiqueta: MODOS[m].nombre, ruta: `/jugar/${m}` })),
  }
}

function unModo(m: Modo, { almacen }: Fuente): Respuesta {
  const mejor = leerRecords(almacen, m)[0]
  const marca = !mejor ? 'Aún no tienes récord ahí.' : m === 'sprint' ? `Tu mejor tiempo: ${tiempo(mejor.tiempoMs)}.` : `Tu mejor marca: ${numero(mejor.puntos)} puntos.`
  return { texto: `${MODOS[m].nombre}. ${MODOS[m].lema}\n${marca}`, enlaces: [{ etiqueta: `Jugar ${MODOS[m].nombre}`, ruta: `/jugar/${m}` }] }
}

function piloto({ ajustes }: Fuente): Respuesta {
  const niveles = Object.values(NIVELES_IA).map((n) => `${n.nombre}: ${n.detalle}`)
  return {
    texto: `El piloto prueba cada columna y giro y puntúa el muro que queda: altura, huecos, hiladas e irregularidad.\n${niveles.join('\n')}\nAhora tienes elegido: ${NIVELES_IA[ajustes.nivelIA].nombre}.`,
    enlaces: [{ etiqueta: 'Probar al maestro', ruta: '/#maestro' }],
  }
}

function controles({ ajustes }: Fuente): Respuesta {
  const teclas = (Object.keys(ORDENES) as Orden[]).map((o) => `${ORDENES[o]}: ${nombreTecla(ajustes.controles[o])}`)
  return { texto: `${teclas.join('\n')}\nEn el teléfono: toque para rotar, arrastre para mover.`, enlaces: [{ etiqueta: 'Cambiar teclas', ruta: '/opciones' }] }
}

function puntos(): Respuesta {
  return {
    texto: `Una hilada: ${PUNTOS[1]}. Dos: ${PUNTOS[2]}. Tres: ${PUNTOS[3]}. Cuatro: ${PUNTOS[4]} puntos.\nLa velocidad empieza en ${msPorFila(1)} ms por fila y en el nivel 10 es de ${msPorFila(10)} ms.`,
    enlaces: [{ etiqueta: 'Ver puntos y ritmo', ruta: '/#puntos' }],
  }
}

function progreso({ almacen }: Fuente): Respuesta {
  const e = leerEstadisticas(almacen)
  if (!e.partidas) return { texto: 'Todavía no hay partidas guardadas en este equipo. ¿Empezamos con la primera?', enlaces: [{ etiqueta: 'Jugar maratón', ruta: '/jugar/maraton' }] }
  return {
    texto: `Partidas: ${numero(e.partidas)}. Líneas: ${numero(e.lineas)}. Mejor puntaje: ${numero(e.mejorPuntos)}.\nLogros: ${conseguidos(e).length} de ${LOGROS.length}. Duelos ganados: ${e.duelosGanados}.`,
    enlaces: [{ etiqueta: 'Ver récords', ruta: '/records' }, { etiqueta: 'Ver logros', ruta: '/logros' }],
  }
}

const REGLAS: [RegExp, (f: Fuente) => Respuesta][] = [
  [/\b(campana|rango|experiencia|desbloque|obra)/, () => ({
    texto: 'La campaña son niveles con una meta cada uno: al cumplirla se abre el siguiente y ganas estrellas. Jugar también te da experiencia y sube tu rango de hornero.',
    enlaces: [{ etiqueta: 'Ver la campaña', ruta: '/campana' }, { etiqueta: 'Ver mi rango', ruta: '/logros' }],
  })],
  [/\b(accesib|daltonism|contraste|vibracion|tutorial|atajos|perfiles|letra grande|tamano)/, () => ({
    texto: 'En Opciones cambias tamaño de texto, contraste, colores para daltonismo, movimiento y vibración, y guardas perfiles de ajustes. En la partida, la tecla ? muestra los atajos.',
    enlaces: [{ etiqueta: 'Abrir opciones', ruta: '/opciones' }],
  })],
  [/\b(clasificacion|ranking|reto|tabla de posiciones)/, () => ({
    texto: 'Con cuenta apareces en la clasificación de maratón, sprint, ultra y duelo, y tienes tres intentos diarios en el reto, con las mismas piezas para todos. El servidor comprueba cada partida jugada por jugada.',
    enlaces: [{ etiqueta: 'Ver clasificación', ruta: '/clasificacion' }, { etiqueta: 'Jugar el reto', ruta: '/jugar/reto' }],
  })],
  [/\b(record|marca|estadistic|logro|progreso|mi mejor)/, progreso],
  [/\b(control|tecla|boton|como (se )?(juega|muevo|rota)|tactil)/, controles],
  [/\b(punt|velocidad|nivel del juego)/, puntos],
  [/\b(piloto|automatic|heuristic|ia|inteligencia|maestro|aprendiz|arquitecto|oficial)\b/, piloto],
  [/\bmodos?\b/, modos],
]

const FRECUENTES: Record<string, RegExp> = {
  cuenta: /cuenta|registr/, precio: /cuest|precio|gratis|pagar/, sinred: /conexion|internet|offline/, movil: /telefono|celular|movil/,
  borrar: /perder|borrar/, tetris: /tetris|oficial de/,
}

export function responder(consulta: string, fuente: Fuente): Respuesta {
  const t = corregir(normalizar(consulta))
  const modo = MODOS_ID.find((m) => t.includes(m))
  if (modo) return unModo(modo, fuente)
  const frecuente = PREGUNTAS.find((p) => FRECUENTES[p.id]?.test(t))
  if (frecuente) return { texto: frecuente.respuesta, opciones: TEMAS.slice(0, 3) }
  const regla = REGLAS.find(([patron]) => patron.test(t))
  if (regla) return regla[1](fuente)
  if (/^(hola|buenas|buen dia)/.test(t)) return SALUDO
  return { texto: 'Eso no lo tengo en mis ladrillos. Puedo contarte sobre estos temas.', opciones: TEMAS }
}
