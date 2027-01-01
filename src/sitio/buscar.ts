/** Buscador global (Ctrl K): modos, páginas y preguntas. */
import { MENUS } from './navegacion'
import { PREGUNTAS } from './preguntas'

export interface Resultado {
  ruta: string
  titulo: string
  detalle: string
}

export const normalizar = (t: string): string => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

const INDICE: Resultado[] = [
  ...MENUS.flatMap((m) => m.enlaces.map((e) => ({ ruta: e.ruta, titulo: e.nombre, detalle: e.detalle }))),
  ...PREGUNTAS.map((p) => ({ ruta: '/#preguntas', titulo: p.pregunta, detalle: p.respuesta })),
]

export function buscar(consulta: string, limite = 8): Resultado[] {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)
  if (!palabras.length) return INDICE.slice(0, limite)
  return INDICE.filter((r) => {
    const texto = normalizar(`${r.titulo} ${r.detalle}`)
    return palabras.every((p) => texto.includes(p))
  }).slice(0, limite)
}
