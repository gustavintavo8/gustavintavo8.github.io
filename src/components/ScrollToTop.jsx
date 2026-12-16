import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../motion/gsap.js'
import { useLenis } from '../motion/SmoothScroll.jsx'

// Tras saltar a un ancla, la página aún puede cambiar de alto por encima del destino (la fuente,
// los artículos del blog que llegan aparte, las imágenes). Durante este rato, cada cambio de alto
// vuelve a apuntar al destino, salvo que el usuario ya haya movido el scroll él mismo.
const SETTLE_MS = 3000
const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown']

// Recibe la ubicación YA mostrada (tras cubrir la cortina), no la del router.
export default function ScrollToTop({ location }) {
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  const prevPath = useRef(null)

  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  const { pathname, hash, key } = location

  useEffect(() => {
    const routeChanged = prevPath.current !== pathname
    prevPath.current = pathname
    let raf = 0
    let tries = 0
    let stopSettling = () => {}

    const toTop = () => {
      const l = lenisRef.current
      if (l) l.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
    }

    const toHash = () => {
      let id = hash.slice(1)
      try {
        id = decodeURIComponent(id)
      } catch {
        // hash mal codificado: usar el crudo
      }
      const el = document.getElementById(id)
      if (!el) {
        // la ruta puede estar aún montando (lazy): reintentar unos frames
        if (tries++ < 40) raf = requestAnimationFrame(toHash)
        return
      }
      ScrollTrigger.refresh()
      const go = (immediate) => {
        const l = lenisRef.current
        // Lenis mide el alto de la página con 250 ms de retardo: recién montada la ruta aún
        // tendría el de la anterior y recortaría el destino (p. ej. /blog → /#proyectos acaba en 0).
        l?.resize()
        if (l) l.scrollTo(el, { immediate })
        else el.scrollIntoView({ behavior: 'auto' }) // sin Lenis (movimiento reducido): salto
      }
      go(routeChanged)

      let height = document.documentElement.scrollHeight
      const ro = new ResizeObserver(() => {
        const h = document.documentElement.scrollHeight
        if (h === height) return
        height = h
        go(false)
      })
      const timer = setTimeout(() => stopSettling(), SETTLE_MS)
      stopSettling = () => {
        ro.disconnect()
        clearTimeout(timer)
        USER_INPUT.forEach((type) => window.removeEventListener(type, stopSettling))
      }
      ro.observe(document.body)
      USER_INPUT.forEach((type) => window.addEventListener(type, stopSettling, { passive: true }))
    }

    if (hash) {
      if (routeChanged) toTop()
      raf = requestAnimationFrame(toHash)
    } else {
      toTop()
    }

    // Recalcular triggers de la ruta recién montada (los viejos se limpian con useGSAP).
    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(refresh)
      stopSettling()
    }
  }, [pathname, hash, key])

  return null
}
