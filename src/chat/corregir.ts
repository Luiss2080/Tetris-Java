/** Tolera erratas: acerca cada palabra a la más parecida del vocabulario que Tito entiende. */

const VOCABULARIO = [
  'maraton', 'sprint', 'ultra', 'duelo', 'reto', 'clasificacion', 'ranking', 'record', 'logro', 'progreso', 'control', 'controles',
  'teclas', 'puntos', 'puntaje', 'velocidad', 'piloto', 'maestro', 'aprendiz', 'arquitecto', 'modos', 'cuenta', 'registro', 'precio',
  'gratis', 'conexion', 'internet', 'telefono', 'celular', 'campana', 'niveles', 'rango', 'experiencia', 'accesibilidad', 'daltonismo',
  'contraste', 'vibracion', 'perfiles', 'tutorial', 'atajos',
]
const ALIAS: Record<string, string> = { q: 'que', k: 'que', xq: 'porque', cel: 'celular', tel: 'telefono', compu: 'equipo' }

/** Cambios necesarios para pasar de una palabra a otra; dos letras vecinas invertidas cuentan como uno. */
export function distancia(a: string, b: string): number {
  const f = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) f[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      f[i][j] = Math.min(f[i - 1][j] + 1, f[i][j - 1] + 1, f[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[i][j] = Math.min(f[i][j], f[i - 2][j - 2] + 1)
    }
  return f[a.length][b.length]
}

function palabra(p: string): string {
  if (ALIAS[p]) return ALIAS[p]
  // Las palabras cortas y las que ya se entienden (también en plural) no se tocan.
  if (p.length < 5 || VOCABULARIO.some((v) => p === v || p === `${v}s` || p === `${v}es`)) return p
  const limite = p.length < 8 ? 1 : 2
  const cercana = VOCABULARIO.map((v) => ({ v, d: distancia(p, v) }))
    .filter(({ v, d }) => d <= limite && v[0] === p[0])
    .sort((x, y) => x.d - y.d)[0]
  return cercana?.v ?? p
}

/** Recibe el texto ya normalizado (sin tildes y en minúsculas). */
export const corregir = (texto: string): string => texto.split(/[^a-z0-9ñ]+/).filter(Boolean).map(palabra).join(' ')
