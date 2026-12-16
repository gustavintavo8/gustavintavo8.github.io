import { useEffect, useSyncExternalStore } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const LERP = 0.16 // por fotograma a 60 fps (como el prototipo)
const FRAME = 1000 / 60
const SETTLE = 0.5 // por debajo de esta diferencia de peso, se fija el objetivo
const FAR = -1e5

/** Peso objetivo para una letra a `distance` px del cursor (smoothstep dentro del radio). */
export function weightAt(distance, { base = 620, max = 800, radius = 280 } = {}) {
  const k = Math.max(0, 1 - distance / radius)
  return base + (max - base) * k * k * (3 - 2 * k)
}

/** Factor de interpolación equivalente a LERP por fotograma de 60 fps, para cualquier dt. */
export function lerpFactor(dt, perFrame = LERP) {
  return 1 - Math.pow(1 - perFrame, dt / FRAME)
}

const subscribeFine = (onChange) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mql = window.matchMedia(FINE_POINTER)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}
const getFine = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(FINE_POINTER).matches
const getFineServer = () => false

/**
 * El peso de cada letra responde a la proximidad del cursor.
 *
 * `lettersRef.current`: array cuyos elementos son un Element o un array de Elements
 * (la primera se mide; todas reciben el peso, p. ej. las dos copias del nombre).
 * Se lee al activarse, así que puede rellenarse en un efecto del componente.
 *
 * Solo con ratón (`(hover: hover) and (pointer: fine)`), nunca con reduced-motion,
 * y solo mientras alguna letra está en pantalla. Escribe `font-weight` (eje wght)
 * directamente en cada letra, fuera de React; al desactivarse lo devuelve a CSS.
 * Las letras deben tener ancho fijo para que el cambio de peso no mueva la línea.
 *
 * El centro de cada letra se mide una vez, relativo a su padre, y se vuelve a medir
 * solo si el padre cambia de tamaño. El padre sí puede moverse (transform, scroll):
 * en cada fotograma se leen solo los rectángulos de los padres.
 */
export function useProximityWeight(
  lettersRef,
  { base = 620, max = 800, radius = 280, enabled = true } = {},
) {
  const reduced = usePrefersReducedMotion()
  const fine = useSyncExternalStore(subscribeFine, getFine, getFineServer)
  const active = enabled && fine && !reduced

  useEffect(() => {
    if (!active) return undefined
    const groups = (lettersRef.current ?? [])
      .map((g) => (Array.isArray(g) ? g.filter(Boolean) : [g]))
      .filter((g) => g.length > 0)
    if (groups.length === 0) return undefined

    const cur = groups.map(() => base)
    const written = groups.map(() => '')
    const anchors = groups.map((g) => g[0].parentElement ?? g[0])
    const uniqueAnchors = [...new Set(anchors)]
    let offsets = null // [dx, dy] del centro de cada letra respecto a la esquina de su padre
    let mx = FAR
    let my = FAR
    let raf = 0
    let last = 0
    const onScreen = new Set()

    const write = (i, w) => {
      const v = w === base ? '' : w.toFixed(1)
      if (v === written[i]) return
      written[i] = v
      for (const el of groups[i]) el.style.fontWeight = v
    }

    const step = (now) => {
      raf = 0
      const dt = last ? Math.min(64, now - last) : FRAME
      last = now
      const k = lerpFactor(dt)
      // Primero todas las lecturas, luego todas las escrituras (sin layout forzado por letra).
      const rects = new Map(uniqueAnchors.map((a) => [a, a.getBoundingClientRect()]))
      if (!offsets) {
        offsets = groups.map((g, i) => {
          const r = g[0].getBoundingClientRect()
          const a = rects.get(anchors[i])
          return [r.left + r.width / 2 - a.left, r.top + r.height / 2 - a.top]
        })
      }
      let moving = false
      for (let i = 0; i < groups.length; i++) {
        const a = rects.get(anchors[i])
        const cx = a.left + offsets[i][0]
        const cy = a.top + offsets[i][1]
        const target = weightAt(Math.hypot(cx - mx, cy - my), { base, max, radius })
        let c = cur[i] + (target - cur[i]) * k
        if (Math.abs(target - c) < SETTLE) c = target
        else moving = true
        cur[i] = c
        write(i, c)
      }
      if (moving && onScreen.size > 0) raf = requestAnimationFrame(step)
      else last = 0
    }

    const schedule = () => {
      if (!raf && onScreen.size > 0) raf = requestAnimationFrame(step)
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      mx = e.clientX
      my = e.clientY
      schedule()
    }
    const onLeave = () => {
      mx = FAR
      my = FAR
      schedule()
    }
    // El ratón sale de la ventana (mouseout sin destino) o la ventana pierde el foco.
    const onOut = (e) => {
      if (!e.relatedTarget) onLeave()
    }
    // Cambio de tamaño de un padre (la fuente, el ancho en vw): se vuelven a medir los centros.
    const ro = new ResizeObserver(() => {
      offsets = null
      schedule()
    })
    uniqueAnchors.forEach((a) => ro.observe(a))

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target)
        else onScreen.delete(entry.target)
      }
      if (onScreen.size > 0) schedule()
      else {
        cancelAnimationFrame(raf)
        raf = 0
        last = 0
      }
    })
    groups.forEach((g) => io.observe(g[0]))

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    document.addEventListener('mouseout', onOut)
    window.addEventListener('blur', onLeave)

    return () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', schedule)
      document.removeEventListener('mouseout', onOut)
      window.removeEventListener('blur', onLeave)
      groups.forEach((g) => g.forEach((el) => (el.style.fontWeight = '')))
    }
  }, [active, base, max, radius, lettersRef])
}

export default useProximityWeight
