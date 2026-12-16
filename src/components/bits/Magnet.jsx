/*
 * Magnet — adaptado de React Bits (https://reactbits.dev/animations/magnet).
 * Misma idea y API básica (`padding` = radio de captura alrededor del elemento, `strength` =
 * divisor del desplazamiento), pero movido con gsap.quickTo sobre `x`/`y` (solo transform) en
 * lugar del muelle propio, con un tope de desplazamiento para que el texto siga legible.
 * Solo actúa con puntero fino y sin movimiento reducido; vuelve a su sitio al salir del radio.
 * Solo escucha el puntero mientras el elemento (con su radio) está en pantalla.
 */
import { useEffect, useRef } from 'react'
import { gsap } from '../../motion/gsap.js'

const FINE = '(hover: hover) and (pointer: fine)'
const NO_REDUCE = '(prefers-reduced-motion: no-preference)'

/**
 * @param {number} [padding] px alrededor del elemento donde el cursor ya lo atrae
 * @param {number} [strength] cuanto mayor, menos se mueve (offset = distancia / strength)
 * @param {number} [max] px: desplazamiento máximo por eje
 */
export default function Magnet({ children, padding = 120, strength = 10, max = 16, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const mm = gsap.matchMedia()
    mm.add(`${FINE} and ${NO_REDUCE}`, () => {
      const opts = { duration: 0.6, ease: 'out' }
      const toX = gsap.quickTo(el, 'x', opts)
      const toY = gsap.quickTo(el, 'y', opts)
      const clamp = gsap.utils.clamp(-max, max)
      let active = false

      const onMove = (e) => {
        const r = el.getBoundingClientRect()
        // r incluye el desplazamiento actual: se descuenta para medir contra la posición de reposo.
        const x = gsap.getProperty(el, 'x')
        const y = gsap.getProperty(el, 'y')
        const cx = r.left - x + r.width / 2
        const cy = r.top - y + r.height / 2
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const near = Math.abs(dx) < r.width / 2 + padding && Math.abs(dy) < r.height / 2 + padding
        if (near) {
          active = true
          toX(clamp(dx / strength))
          toY(clamp(dy / strength))
        } else if (active) {
          active = false
          toX(0)
          toY(0)
        }
      }
      const onLeave = () => {
        if (!active) return
        active = false
        toX(0)
        toY(0)
      }
      // El ratón sale de la ventana (mouseout sin destino) o la ventana pierde el foco.
      const onOut = (e) => {
        if (!e.relatedTarget) onLeave()
      }

      let listening = false
      const listen = (on) => {
        if (on === listening) return
        listening = on
        const method = on ? 'addEventListener' : 'removeEventListener'
        window[method]('pointermove', onMove, { passive: true })
        document[method]('mouseout', onOut)
        window[method]('blur', onLeave)
        if (!on) onLeave()
      }
      const io = new IntersectionObserver((entries) => listen(entries[entries.length - 1].isIntersecting), {
        rootMargin: `${padding}px`,
      })
      io.observe(el)

      return () => {
        io.disconnect()
        active = false // sin tween de vuelta: clearProps lo deja en su sitio
        listen(false)
        gsap.set(el, { clearProps: 'transform' })
      }
    })
    return () => mm.revert()
  }, [padding, strength, max])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
