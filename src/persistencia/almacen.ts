/** Persistencia detrás de una interfaz: hoy el navegador, mañana la API. */
export interface Almacen {
  leer<T>(clave: string, porDefecto: T): T
  guardar<T>(clave: string, valor: T): void
}

const PREFIJO = 'hornada:'

export const almacenLocal: Almacen = {
  leer<T>(clave: string, porDefecto: T): T {
    try {
      const crudo = localStorage.getItem(PREFIJO + clave)
      return crudo ? (JSON.parse(crudo) as T) : porDefecto
    } catch {
      return porDefecto
    }
  },
  guardar(clave, valor) {
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
    } catch {
      // Sin espacio o modo privado: el juego sigue sin guardar.
    }
  },
}

export function almacenMemoria(): Almacen {
  const datos = new Map<string, string>()
  return {
    leer: <T,>(clave: string, porDefecto: T) => (datos.has(clave) ? (JSON.parse(datos.get(clave)!) as T) : porDefecto),
    guardar: (clave, valor) => void datos.set(clave, JSON.stringify(valor)),
  }
}
