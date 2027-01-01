/** Insertable para colegios y negocios: dirección y código del marco. */
export interface Marco {
  nombre: string
  modo: 'maraton' | 'sprint' | 'ultra' | 'zen'
}

export const urlMarco = (m: Marco, origen: string): string => {
  const nombre = m.nombre.trim().slice(0, 40)
  return `${origen}/marco/${m.modo}${nombre ? `?${new URLSearchParams({ de: nombre })}` : ''}`
}

export const codigoMarco = (m: Marco, origen: string): string =>
  `<iframe src="${urlMarco(m, origen).replace(/&/g, '&amp;')}" title="Hornada" width="420" height="760" style="border:0;border-radius:16px" loading="lazy"></iframe>`
