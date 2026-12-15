import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap } from '../motion/gsap.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import ScrollToTop from './ScrollToTop.jsx'

const COVER = 0.2
const UNCOVER = 0.2
const FADE = 0.075 // dos mitades = 150 ms

// children: (location) => node. Se renderiza con la ubicación "mostrada", que solo
// cambia cuando la cortina ya cubre la pantalla.
export default function PageTransition({ children }) {
  const location = useLocation()
  const reduced = usePrefersReducedMotion()
  const curtain = useRef(null)
  const latest = useRef(location)
  const [displayed, setDisplayed] = useState(location)

  useEffect(() => {
    latest.current = location
  })

  // Si solo cambia el hash/estado dentro de la misma ruta no hay cortina.
  const shown = location.pathname === displayed.pathname ? location : displayed

  const uncover = () => {
    const el = curtain.current
    if (!el) return
    gsap.killTweensOf(el)
    if (reduced) {
      gsap.to(el, {
        opacity: 0,
        duration: FADE,
        ease: 'inOut',
        onComplete: () => gsap.set(el, { scaleY: 0, opacity: 1 }),
      })
    } else {
      gsap.to(el, { scaleY: 0, transformOrigin: '50% 0%', duration: UNCOVER, ease: 'inOut' })
    }
  }

  useEffect(() => {
    const el = curtain.current
    if (!el) return undefined
    if (location.pathname === displayed.pathname) {
      uncover() // primera carga (nada que hacer) o se canceló la navegación
      return undefined
    }
    gsap.killTweensOf(el)
    const done = () => setDisplayed(latest.current)
    if (reduced) {
      gsap.set(el, { scaleY: 1, opacity: 0 })
      gsap.to(el, { opacity: 1, duration: FADE, ease: 'inOut', onComplete: done })
    } else {
      gsap.to(el, {
        scaleY: 1,
        transformOrigin: '50% 100%',
        duration: COVER,
        ease: 'inOut',
        onComplete: done,
      })
    }
    return () => gsap.killTweensOf(el)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  // Nueva ruta ya montada bajo la cortina: descubrir.
  useEffect(() => {
    uncover()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayed])

  return (
    <>
      <ScrollToTop location={shown} />
      {children(shown)}
      <div
        ref={curtain}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'var(--ink)',
          pointerEvents: 'none',
          transform: 'scaleY(0)',
          transformOrigin: '50% 100%',
          willChange: 'transform',
        }}
      />
    </>
  )
}
