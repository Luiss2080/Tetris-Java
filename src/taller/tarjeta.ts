/** Tarjeta de obra: imagen SVG del muro final para compartir o descargar. */
export interface DatosTarjeta {
  modo: string
  puntos: string
  lineas: number
  tiempo: string
  rejilla: number[][]
  colores: string[]
}

const limpio = (t: string) => t.replace(/[<>&"']/g, '')

export function tarjetaSvg(d: DatosTarjeta): string {
  const celdas = d.rejilla
    .flatMap((fila, y) =>
      fila.map((v, x) => (v ? `<rect x="${64 + x * 30}" y="${96 + y * 30}" width="28" height="28" rx="4" fill="${d.colores[v - 1]}"/>` : '')),
    )
    .join('')
  const cifra = (y: number, nombre: string, valor: string) =>
    `<text x="420" y="${y}" fill="#c3afc9" font-size="22">${nombre}</text><text x="420" y="${y + 52}" fill="#f5b83d" font-size="52" font-weight="800">${limpio(valor)}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800" font-family="sans-serif">
<rect width="800" height="800" fill="#1b1124"/>
<path d="M44 60h332v660H44Z" fill="#2a1c36" stroke="#ef5b3c" stroke-width="8"/>${celdas}
<text x="420" y="110" fill="#17b5a3" font-size="24" font-weight="700">HORNADA</text>
<text x="420" y="168" fill="#fbf1e4" font-size="44" font-weight="800">${limpio(d.modo)}</text>
${cifra(250, 'Puntos', d.puntos)}${cifra(370, 'Hiladas', String(d.lineas))}${cifra(490, 'Tiempo', d.tiempo)}
<text x="420" y="690" fill="#fbf1e4" font-size="24">¿Levantas un muro mejor?</text></svg>`
}
