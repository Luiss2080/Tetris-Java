/** Fecha y semilla del reto diario (hora de Bolivia, sin horario de verano). */
import { createHmac } from 'node:crypto'

export const fechaReto = (ahora: number): string => new Date(ahora - 4 * 3_600_000).toISOString().slice(0, 10)

/** Depende del secreto del servidor: nadie puede calcular los retos futuros. */
export const semillaReto = (secreto: string, fecha: string): number =>
  createHmac('sha256', secreto).update(`reto:${fecha}`).digest().readUInt32BE(0) >>> 1
