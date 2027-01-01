/** Formas de los mensajes de Tito. */
export interface Opcion {
  etiqueta: string
  /** Texto que se envía como si lo escribiera la persona, o una orden que empieza por «guia:». */
  valor: string
}

export interface Fila {
  campo: number
  etiqueta: string
  valor: string
}

export interface Respuesta {
  texto: string
  opciones?: Opcion[]
  enlaces?: { etiqueta: string; ruta: string }[]
  resumen?: Fila[]
  whatsapp?: string
}

export interface Mensaje extends Respuesta {
  id: number
  de: 'tito' | 'yo'
}
