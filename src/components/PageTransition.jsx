import { startTransition, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap } from '../motion/gsap.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import ScrollToTop from './ScrollToTop.jsx'

const COVER = 0.2
const UNCOVER = 0.2
const FADE = 0.075 // dos mitades = 150 ms
const READY_TIMEOUT = 4000 // ms: si el chunk no llega, se cambia igualmente (Suspense muestra el fallback)

// ready(location) => Promise opcional: el cambio de ruta espera a que el chunk destino esté cargado.
// children: (location) => node. Se renderiza con la ubicación "mostrada", que solo
// cambia cuando la cortina ya cubre la pantalla.
export default function PageTransition({ children, ready }) {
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
      // Solo cambiar el origen cuando está totalmente cubierto (así no hay salto al interrumpir).
      if (gsap.getProperty(el, 'scaleY') >= 0.999) gsap.set(el, { transformOrigin: '50% 0%' })
      gsap.to(el, { scaleY: 0, duration: UNCOVER, ease: 'inOut' })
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
    let cancelled = false
    let timer
    const swap = (timedOut) => {
      clearTimeout(timer)
      if (cancelled) return
      // Con el chunk listo, transición (React no enseña fallbacks intermedios). Si venció el
      // tiempo, cambio urgente: así Suspense muestra su fallback bajo la cortina en vez de esperar.
      if (timedOut) setDisplayed(latest.current)
      else startTransition(() => setDisplayed(latest.current))
    }
    const done = () => {
      // el cambio de ruta espera al chunk de la ruta destino (la cortina sigue cubriendo),
      // pero nunca más de READY_TIMEOUT: un chunk colgado no debe congelar la navegación.
      const wait = Promise.resolve(ready ? ready(latest.current) : null)
        .catch(() => {})
        .then(() => false)
      const timeout = new Promise((resolve) => {
        timer = setTimeout(() => resolve(true), READY_TIMEOUT)
      })
      Promise.race([wait, timeout]).then(swap)
    }
    if (reduced) {
      if (gsap.getProperty(el, 'scaleY') < 0.001) gsap.set(el, { scaleY: 1, opacity: 0 })
      gsap.to(el, { opacity: 1, duration: FADE, ease: 'inOut', onComplete: done })
    } else {
      if (gsap.getProperty(el, 'scaleY') < 0.001) gsap.set(el, { transformOrigin: '50% 100%' })
      gsap.to(el, { scaleY: 1, duration: COVER, ease: 'inOut', onComplete: done })
    }
    return () => {
      cancelled = true
      clearTimeout(timer)
      gsap.killTweensOf(el)
    }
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
