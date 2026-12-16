/*
 * ScrollVelocity — adaptado de React Bits (https://reactbits.dev/text-animations/scroll-velocity).
 * Mismo API e idea de marcado (filas de texto que corren, velocidad base por fila, sentido
 * alterno, empuje extra según la velocidad de scroll y giro con el sentido del scroll), pero
 * movido con GSAP en lugar de `motion`: un callback de gsap.ticker, transform `x` y bucle
 * continuo con gsap.utils.wrap. Se pausa fuera de pantalla y con la pestaña oculta.
 */
import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../motion/gsap.js'
import { usePrefersReducedMotion } from '../../motion/usePrefersReducedMotion.js'

const FACTOR_PER_PX_S = 1 / 200 // 1000 px/s de scroll => +5x la velocidad base (como el original)
const MAX_FACTOR = 8
const EASE_BACK = 0.22 // s: constante de tiempo con la que la velocidad extra vuelve a la base
const FLIP_THRESHOLD = 20 // px/s: por debajo, el scroll no cambia el sentido
const MAX_DT = 200 // ms: tope por fotograma (a pocos fps la cinta no se frena; tras una pausa no salta)

/**
 * @param {object} props
 * @param {Array<Array<string>>} props.texts filas; cada fila es una lista de textos
 * @param {number} [props.velocity] px/s de la fila base (las impares van en sentido contrario)
 * @param {number} [props.gap] px entre textos
 */
export default function ScrollVelocity({ texts = [], velocity = 60, gap = 48, className = '' }) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef(null)
  const [copies, setCopies] = useState(() => texts.map(() => 3))

  useEffect(() => {
    if (reduced) return undefined
    const root = rootRef.current
    const rows = Array.from(root.querySelectorAll('.sv__row')).map((row, i) => ({
      track: row.querySelector('.sv__track'),
      copy: row.querySelector('.sv__copy'),
      el: row,
      sign: i % 2 === 0 ? -1 : 1,
      pos: 0,
      width: 0,
    }))
    rows.forEach((r) => {
      r.set = gsap.quickSetter(r.track, 'x', 'px')
    })

    const measure = () => {
      const counts = rows.map((r) => {
        r.width = r.copy.getBoundingClientRect().width
        return r.width > 0 ? Math.ceil(r.el.clientWidth / r.width) + 1 : 3
      })
      setCopies((prev) => (prev.every((n, i) => n === counts[i]) ? prev : counts))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    rows.forEach((r) => ro.observe(r.copy))

    let smooth = 0 // velocidad de scroll suavizada, px/s (con signo)
    let dir = 1 // sentido global; cambia con el sentido del scroll
    let lastY = window.scrollY

    const tick = (_time, deltaMs) => {
      const dt = Math.min(deltaMs, MAX_DT) / 1000
      if (dt <= 0) return
      const y = window.scrollY // Lenis escribe aquí, así que vale con y sin Lenis
      const instant = (y - lastY) / dt
      lastY = y
      smooth += (instant - smooth) * (1 - Math.exp(-dt / EASE_BACK))
      if (Math.abs(smooth) > FLIP_THRESHOLD) dir = smooth > 0 ? 1 : -1
      const factor = Math.min(Math.abs(smooth) * FACTOR_PER_PX_S, MAX_FACTOR)

      rows.forEach((r) => {
        if (!r.width) return
        r.pos = gsap.utils.wrap(-r.width, 0, r.pos + r.sign * dir * velocity * (1 + factor) * dt)
        r.set(r.pos)
      })
    }

    let onScreen = false
    let running = false
    const sync = () => {
      const should = onScreen && !document.hidden
      if (should && !running) {
        // Al reanudar, la velocidad de scroll de antes de la pausa ya no vale.
        lastY = window.scrollY
        smooth = 0
        gsap.ticker.add(tick)
      } else if (!should && running) {
        gsap.ticker.remove(tick)
      }
      running = should
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        sync()
      },
      { rootMargin: '100px 0px' },
    )
    io.observe(root)
    document.addEventListener('visibilitychange', sync)

    return () => {
      document.removeEventListener('visibilitychange', sync)
      io.disconnect()
      ro.disconnect()
      gsap.ticker.remove(tick)
      rows.forEach((r) => gsap.set(r.track, { clearProps: 'transform' }))
    }
  }, [reduced, velocity])

  const rowCopies = (i) => (reduced ? 1 : (copies[i] ?? 3))

  return (
    <div ref={rootRef} className={`sv ${reduced ? 'sv--static' : ''} ${className}`} style={{ '--sv-gap': `${gap}px` }}>
      {texts.map((row, i) => (
        <div key={i} className="sv__row">
          <div className="sv__track">
            {Array.from({ length: rowCopies(i) }, (_, k) => (
              <span key={k} className="sv__copy">
                {row.map((text) => (
                  <span key={text} className="sv__item">
                    {text}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
