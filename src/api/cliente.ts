/** Llamadas a la API por el mismo origen. Si no hay servidor, el juego sigue en local. */
export class ErrorApi extends Error {
  readonly estado: number
  constructor(estado: number, mensaje: string) {
    super(mensaje)
    this.estado = estado
  }
}

const SIN_SERVIDOR = 'No hay conexión con el servidor. Puedes seguir jugando sin cuenta.'

export async function api<T>(metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, cuerpo?: object): Promise<T> {
  let respuesta: Response
  let datos: unknown
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers: cuerpo ? { 'content-type': 'application/json' } : undefined,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    })
    datos = await respuesta.json()
  } catch {
    throw new ErrorApi(0, SIN_SERVIDOR)
  }
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, (datos as { error?: string }).error ?? SIN_SERVIDOR)
  return datos as T
}

export const mensajeDe = (error: unknown): string => (error instanceof ErrorApi ? error.message : SIN_SERVIDOR)
