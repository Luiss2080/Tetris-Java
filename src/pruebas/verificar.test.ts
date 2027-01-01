import { describe, expect, it } from 'vitest'
import { jugarBot } from '../compartido/bot'
import { EnvioInvalido, leerEnvio, verificarPartida } from '../compartido/verificar'

describe('verificación de partidas', () => {
  it.each(['maraton', 'sprint', 'ultra', 'duelo'] as const)('reproduce una partida de %s', (modo) => {
    const envio = leerEnvio(jugarBot(modo, 1234, { piezas: modo === 'sprint' ? 400 : 30 }))
    const resultado = verificarPartida(modo, 1234, envio)
    expect(resultado.piezas).toBeGreaterThan(0)
    expect(verificarPartida(modo, 1234, envio)).toEqual(resultado)
    if (modo === 'sprint') expect(resultado.lineas).toBeGreaterThanOrEqual(40)
  }, 30_000)

  it('rechaza una duración que no coincide', () => {
    const envio = jugarBot('ultra', 7, { piezas: 10 })
    expect(() => verificarPartida('ultra', 7, { ...envio, pasos: envio.pasos + 60 })).toThrow(EnvioInvalido)
  })

  it('rechaza una partida sin terminar', () => {
    expect(() => verificarPartida('maraton', 7, { pasos: 100, acciones: [[1, 'caida']] })).toThrow(EnvioInvalido)
  })

  it('rechaza jugadas del piloto, escombro, desorden y ráfagas', () => {
    const mal = [
      [[1, { x: 0, rot: 0 }]],
      [[1, { escombro: 4, hueco: 0 }]],
      [[5, 'izq'], [1, 'izq']],
      Array.from({ length: 13 }, () => [1, 'izq']),
    ]
    for (const acciones of mal) expect(() => leerEnvio({ pasos: 100, acciones })).toThrow(EnvioInvalido)
    expect(() => leerEnvio(null)).toThrow(EnvioInvalido)
    expect(() => leerEnvio({ pasos: 1e9, acciones: [] })).toThrow(EnvioInvalido)
  })
})
