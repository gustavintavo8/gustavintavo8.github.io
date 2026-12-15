export const B64URL_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

export const randomB64urlChar = () =>
  B64URL_CHARS[Math.floor(Math.random() * B64URL_CHARS.length)]

/**
 * Un fotograma del descifrado: los caracteres hasta k son los finales y el
 * resto son aleatorios (los espacios se conservan). k crece con progress 0..1.
 */
export function scrambleFrame(final, progress, rand = randomB64urlChar) {
  const chars = [...final]
  const k = Math.floor(chars.length * Math.min(1, Math.max(0, progress)))
  return chars.map((c, i) => (i < k || c === ' ' ? c : rand())).join('')
}

const SWAP_MS = 45

/**
 * Descifra `final` dentro de `el` de izquierda a derecha.
 * Resuelve cuando el.textContent === final. Con `reduced` pone el texto al
 * instante. Con `signal` (AbortSignal) se puede cancelar: deja el texto final
 * y resuelve igualmente, así un efecto de React que se desmonta no deja nada a medias.
 */
export function scrambleTo(
  el,
  final,
  { duration = 650, delay = 0, reduced = false, signal } = {},
) {
  return new Promise((resolve) => {
    if (reduced || signal?.aborted) {
      el.textContent = final
      resolve()
      return
    }
    const length = [...final].length
    const start = performance.now() + delay
    let raf = 0
    let lastSwap = -Infinity
    let frameText = ''

    const finish = () => {
      cancelAnimationFrame(raf)
      signal?.removeEventListener('abort', finish)
      el.textContent = final
      resolve()
    }
    signal?.addEventListener('abort', finish, { once: true })

    const frame = (now) => {
      const t = now - start
      if (t < 0) {
        raf = requestAnimationFrame(frame)
        return
      }
      const progress = Math.min(1, t / duration)
      if (progress >= 1) {
        finish()
        return
      }
      // El resto se re-aleatoriza solo cada SWAP_MS; el prefijo final avanza cada frame.
      if (now - lastSwap > SWAP_MS) {
        frameText = scrambleFrame(final, progress)
        lastSwap = now
      } else {
        const k = Math.floor(length * progress)
        const prefix = [...final].slice(0, k).join('')
        frameText = prefix + [...frameText].slice(k).join('')
      }
      el.textContent = frameText
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  })
}
