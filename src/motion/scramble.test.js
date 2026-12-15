import { describe, it, expect } from 'vitest'
import { scrambleFrame, B64URL_CHARS } from './scramble.js'

// Aleatorio determinista que nunca devuelve un carácter del texto de prueba.
const rand = () => '#'

describe('scrambleFrame', () => {
  const final = 'Gustavo Sobrado'

  it('con progreso 0 no contiene el texto final (salvo espacios)', () => {
    const out = scrambleFrame(final, 0, rand)
    expect(out).toBe('####### #######')
    expect(out).not.toBe(final)
  })

  it('con progreso 1 es exactamente el final', () => {
    expect(scrambleFrame(final, 1, rand)).toBe(final)
  })

  it('conserva los espacios en su sitio', () => {
    for (const p of [0, 0.3, 0.7, 1]) {
      const out = scrambleFrame(final, p, rand)
      ;[...final].forEach((c, i) => {
        if (c === ' ') expect(out[i]).toBe(' ')
      })
    }
  })

  it('mantiene la longitud constante', () => {
    for (const p of [0, 0.1, 0.5, 0.99, 1]) {
      expect(scrambleFrame(final, p, rand)).toHaveLength(final.length)
    }
  })

  it('resuelve de izquierda a derecha', () => {
    const out = scrambleFrame('abcdef', 0.5, rand)
    expect(out).toBe('abc###')
  })

  it('B64URL_CHARS tiene los 64 caracteres base64url', () => {
    expect(B64URL_CHARS).toHaveLength(64)
  })
})
