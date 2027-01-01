/** Límite de intentos en memoria por clave (IP, correo...). */
export interface Limite {
  /** Cuenta un intento y dice si todavía está permitido. */
  intentar(clave: string): boolean
  olvidar(clave: string): void
}

export function crearLimite(maximo: number, ventanaMs: number, ahora: () => number = Date.now): Limite {
  const usos = new Map<string, { n: number; hasta: number }>()
  return {
    intentar(clave) {
      const t = ahora()
      if (usos.size > 5000) for (const [k, v] of usos) if (v.hasta <= t) usos.delete(k)
      let uso = usos.get(clave)
      if (!uso || uso.hasta <= t) usos.set(clave, (uso = { n: 0, hasta: t + ventanaMs }))
      return ++uso.n <= maximo
    },
    olvidar: (clave) => void usos.delete(clave),
  }
}
