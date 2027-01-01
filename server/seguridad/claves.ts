/** Contraseñas con scrypt y sal propia; tokens aleatorios guardados como hash. */
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const N = 2 ** 15
const r = 8
const p = 1

const derivar = (clave: string, sal: Buffer, n: number): Promise<Buffer> =>
  new Promise((bien, mal) =>
    scrypt(clave, sal, 32, { N: n, r, p, maxmem: 128 * n * r * 2 }, (e, k) => (e ? mal(e) : bien(k))),
  )

export async function cifrarClave(clave: string): Promise<string> {
  const sal = randomBytes(16)
  return `scrypt$${N}$${sal.toString('base64')}$${(await derivar(clave, sal, N)).toString('base64')}`
}

export async function comprobarClave(clave: string, guardada: string): Promise<boolean> {
  const [tipo, n, sal, hash] = guardada.split('$')
  if (tipo !== 'scrypt' || !hash) return false
  const esperado = Buffer.from(hash, 'base64')
  const obtenido = await derivar(clave, Buffer.from(sal, 'base64'), Number(n))
  return esperado.length === obtenido.length && timingSafeEqual(esperado, obtenido)
}

export const tokenNuevo = (bytes = 32): string => randomBytes(bytes).toString('base64url')
export const huella = (token: string): string => createHash('sha256').update(token).digest('hex')
