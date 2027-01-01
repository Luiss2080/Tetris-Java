/** Guía de tres preguntas que recomienda un modo, con resumen editable. Sin DOM. */
import { NIVELES_IA, type NivelIA } from '../ia/niveles'
import { MODOS, type Modo } from '../motor/modos'
import type { Respuesta } from './tipos'

export const PASOS = [
  { etiqueta: 'Tiempo', texto: '¿Cuánto tiempo tienes?', opciones: ['Dos minutos', 'Un rato', 'Sin apuro'] },
  { etiqueta: 'Ganas', texto: '¿Qué te provoca hoy?', opciones: ['Competir', 'Correr', 'Aguantar'] },
  { etiqueta: 'Experiencia', texto: '¿Cuánto has jugado a encajar piezas?', opciones: ['Nada', 'Algo', 'Mucho'] },
]

export function modoPara([tiempo, ganas]: string[]): Modo {
  if (ganas === 'Competir') return 'duelo'
  if (tiempo === 'Dos minutos') return 'ultra'
  if (tiempo === 'Sin apuro') return 'zen'
  return ganas === 'Correr' ? 'sprint' : 'maraton'
}

export const nivelPara = (experiencia: string): NivelIA =>
  experiencia === 'Nada' ? 'aprendiz' : experiencia === 'Algo' ? 'oficial' : 'maestro'

export const preguntar = (paso: number): Respuesta => ({
  texto: `Pregunta ${paso + 1} de ${PASOS.length}. ${PASOS[paso].texto}`,
  opciones: PASOS[paso].opciones.map((o) => ({ etiqueta: o, valor: `guia:${paso}:${o}` })),
})

export function cerrarGuia(datos: string[]): Respuesta {
  const modo = modoPara(datos)
  const nivel = NIVELES_IA[nivelPara(datos[2])].nombre
  const extra = modo === 'duelo' ? ` contra el nivel ${nivel}` : ''
  return {
    texto: `Te toca ${MODOS[modo].nombre}${extra}. ${MODOS[modo].lema}`,
    resumen: PASOS.map((p, i) => ({ campo: i, etiqueta: p.etiqueta, valor: datos[i] })),
    enlaces: [{ etiqueta: `Jugar ${MODOS[modo].nombre}`, ruta: `/jugar/${modo}` }],
    whatsapp: `Hola, Tito me recomendó el modo ${MODOS[modo].nombre} de Hornada (${datos.join(', ').toLowerCase()}).`,
  }
}

export interface Avance {
  datos: string[]
  respuesta: Respuesta
}

/** Interpreta las órdenes «guia:inicio», «guia:paso:valor» y «guia:editar:paso». */
export function avanzar(orden: string, previos: string[]): Avance {
  const [, a, b] = orden.split(':')
  if (a === 'inicio') return { datos: [], respuesta: preguntar(0) }
  if (a === 'editar') return { datos: previos, respuesta: preguntar(Number(b)) }
  const paso = Number(a)
  const datos = [...previos]
  datos[paso] = b
  const falta = PASOS.findIndex((_, i) => !datos[i])
  return { datos, respuesta: falta < 0 ? cerrarGuia(datos) : preguntar(falta) }
}
