/** Error con código HTTP y un mensaje que se puede mostrar. */
export class ErrorHttp extends Error {
  readonly estado: number
  constructor(estado: number, mensaje: string) {
    super(mensaje)
    this.estado = estado
  }
}

export const exigir: (condicion: unknown, estado: number, mensaje: string) => asserts condicion = (condicion, estado, mensaje) => {
  if (!condicion) throw new ErrorHttp(estado, mensaje)
}

/** Lee un texto de un cuerpo que viene de fuera. */
export const texto = (cuerpo: unknown, campo: string, max = 200): string => {
  const v = (cuerpo as Record<string, unknown> | null)?.[campo]
  exigir(typeof v === 'string' && v.length <= max, 400, `Falta el campo «${campo}».`)
  return v
}
