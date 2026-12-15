import { describe, expect, it } from 'vitest'
import { lerpFactor, weightAt } from './useProximityWeight.js'

describe('weightAt', () => {
  const opts = { base: 620, max: 800, radius: 280 }

  it('da el peso máximo con el cursor encima de la letra', () => {
    expect(weightAt(0, opts)).toBe(800)
  })

  it('vuelve al peso base en el borde del radio y fuera de él', () => {
    expect(weightAt(280, opts)).toBe(620)
    expect(weightAt(10_000, opts)).toBe(620)
  })

  it('sigue un smoothstep: a mitad de radio, a mitad de camino', () => {
    expect(weightAt(140, opts)).toBeCloseTo(710, 5)
  })

  it('crece de forma monótona al acercarse', () => {
    const ws = [280, 210, 140, 70, 0].map((d) => weightAt(d, opts))
    ws.slice(1).forEach((w, i) => expect(w).toBeGreaterThan(ws[i]))
  })
})

describe('lerpFactor', () => {
  it('es 0.16 en un fotograma de 60 fps', () => {
    expect(lerpFactor(1000 / 60)).toBeCloseTo(0.16, 10)
  })

  it('a 120 fps, dos pasos equivalen a uno de 60 fps', () => {
    const half = lerpFactor(1000 / 120)
    expect(1 - (1 - half) ** 2).toBeCloseTo(0.16, 10)
  })
})
