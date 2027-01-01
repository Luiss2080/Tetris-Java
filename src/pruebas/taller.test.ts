import { describe, expect, it } from 'vitest'
import { almacenMemoria } from '../persistencia/almacen'
import { abierto, coloresDe, ESMALTES } from '../taller/coleccion'
import { anotarEncargos, encargosDe, leerAvance } from '../taller/encargos'
import { codigoMarco, urlMarco } from '../taller/insertar'
import { enlaceDe, leerDesafio, superado } from '../taller/retoEnlace'
import { tarjetaSvg } from '../taller/tarjeta'
import { diasRestantes, leerXp, nivelDe, sumarXp, temporadaDe, xpDePartida } from '../taller/temporada'

const hoy = new Date(2027, 0, 15)

describe('temporada de obra', () => {
  it('suma experiencia y sube de nivel', () => {
    const a = almacenMemoria()
    expect(xpDePartida({ lineas: 20, puntos: 3000, cuartetos: 1 })).toBe(270)
    expect(sumarXp(a, 650, hoy)).toEqual({ antes: 1, ahora: 3 })
    expect(leerXp(a, hoy)).toBe(650)
    expect(nivelDe(999999)).toBe(12)
  })
  it('se reinicia cada trimestre', () => {
    const a = almacenMemoria()
    sumarXp(a, 500, hoy)
    expect(leerXp(a, new Date(2027, 3, 1))).toBe(0)
    expect(temporadaDe(hoy).id).toBe('2027-T1')
    expect(diasRestantes(new Date(2027, 2, 31))).toBe(0)
  })
})

describe('encargos del día', () => {
  it('da tres metas de medidas distintas y estables', () => {
    const e = encargosDe(hoy)
    expect(new Set(e.map((x) => x.medida)).size).toBe(3)
    expect(encargosDe(hoy)).toEqual(e)
  })
  it('paga cada encargo una sola vez', () => {
    const a = almacenMemoria()
    const grande = { lineas: 100, puntos: 100000, cuartetos: 5 }
    for (let i = 0; i < 4; i++) anotarEncargos(a, grande, hoy)
    const total = encargosDe(hoy).reduce((n, e) => n + e.xp, 0)
    expect(leerAvance(a, hoy).pagados).toHaveLength(3)
    expect(leerXp(a, hoy)).toBe(total)
  })
})

describe('colección', () => {
  it('abre por nivel y el de fábrica usa el tema', () => {
    expect(abierto(ESMALTES[1], 2)).toBe(false)
    expect(abierto(ESMALTES[1], 3)).toBe(true)
    expect(coloresDe('fabrica')).toBeUndefined()
    expect(coloresDe('terracota')).toHaveLength(8)
  })
})

describe('reto por enlace', () => {
  it('va y vuelve en la dirección', () => {
    const d = { modo: 'ultra', semilla: 123456, meta: 900, nombre: 'Rosa' } as const
    const url = new URL(enlaceDe(d, 'https://h.test'))
    expect(leerDesafio('ultra', url.search)).toEqual(d)
    expect(superado(d, 901, 0, true)).toBe(true)
    expect(superado({ ...d, modo: 'sprint', meta: 60000 }, 0, 50000, false)).toBe(false)
  })
  it('rechaza enlaces rotos', () => {
    expect(leerDesafio('ultra', '?s=&m=5')).toBeNull()
    expect(leerDesafio('zen', '?s=1&m=5')).toBeNull()
    expect(leerDesafio('ultra', '?s=1&m=-2')).toBeNull()
  })
})

describe('tarjeta e insertable', () => {
  it('dibuja el muro y limpia el texto', () => {
    const svg = tarjetaSvg({ modo: '<x>', puntos: '10', lineas: 1, tiempo: '0:10', rejilla: [[1, 0]], colores: ['#abc'] })
    expect(svg).toContain('fill="#abc"')
    expect(svg).not.toContain('<x>')
  })
  it('escapa el nombre en el marco', () => {
    const m = { nombre: 'Colegio "Sur" <b>', modo: 'ultra' } as const
    expect(urlMarco(m, 'https://h.test')).not.toContain('<')
    expect(codigoMarco(m, 'https://h.test')).toContain('<iframe src="https://h.test/marco/ultra?de=')
  })
})
