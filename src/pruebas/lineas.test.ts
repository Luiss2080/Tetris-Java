/** Porte de TableroLimpiezaLineasTest.java. */
import { describe, expect, it } from 'vitest'
import { PUNTOS } from '../motor/juego'
import { ALTO, ANCHO, limpiarFilas, rejillaVacia, type Rejilla } from '../motor/tablero'

const llenar = (g: Rejilla, y: number, valor: number) => g[y].fill(valor)
const vacia = (g: Rejilla, y: number) => expect(g[y]).toEqual(Array(ANCHO).fill(0))

describe('limpieza de líneas', () => {
  it('elimina líneas no contiguas sin duplicar ni perder filas', () => {
    const g = rejillaVacia()
    const centinelas: [number, number][] = [[0, 1], [1, 2], [2, 3], [4, 4], [5, 5], [6, 6]]
    for (const [y, v] of centinelas) g[y][0] = v
    llenar(g, 3, 100)
    llenar(g, 7, 100)
    expect(limpiarFilas(g)).toHaveLength(2)
    expect(PUNTOS[2]).toBe(300)
    vacia(g, 0)
    vacia(g, 1)
    expect([2, 3, 4, 5, 6, 7].map((y) => g[y][0])).toEqual([1, 2, 3, 4, 5, 6])
    for (let y = 8; y < ALTO; y++) vacia(g, y)
    expect(g).toHaveLength(ALTO)
  })

  it('elimina dos líneas contiguas', () => {
    const g = rejillaVacia()
    g[0][0] = 1
    g[1][0] = 2
    g[2][0] = 3
    llenar(g, 3, 100)
    llenar(g, 4, 100)
    expect(limpiarFilas(g)).toHaveLength(2)
    vacia(g, 0)
    vacia(g, 1)
    expect([2, 3, 4].map((y) => g[y][0])).toEqual([1, 2, 3])
  })

  it('cuatro líneas a la vez dan el bono máximo', () => {
    const g = rejillaVacia()
    for (let y = ALTO - 4; y < ALTO; y++) llenar(g, y, 200)
    expect(limpiarFilas(g)).toHaveLength(4)
    expect(PUNTOS[4]).toBe(800)
    for (let y = 0; y < ALTO; y++) vacia(g, y)
  })

  it('una fila casi completa no se elimina', () => {
    const g = rejillaVacia()
    llenar(g, 10, 5)
    g[10][9] = 0
    expect(limpiarFilas(g)).toHaveLength(0)
    expect(g[10][0]).toBe(5)
  })
})
