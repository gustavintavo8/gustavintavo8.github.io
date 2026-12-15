import { createContext, useContext, useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap.js'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js'

const LenisContext = createContext(null)

// El hook va junto al provider por contrato (Task 3); no afecta a fast refresh del resto.
// eslint-disable-next-line react-refresh/only-export-components
export function useLenis() {
  return useContext(LenisContext)
}

export default function SmoothScroll({ children }) {
  const reduced = usePrefersReducedMotion()
  const [lenis, setLenis] = useState(null)

  useEffect(() => {
    if (reduced) return undefined

    const instance = new Lenis()
    const onScroll = () => ScrollTrigger.update()
    const tick = (t) => instance.raf(t * 1000)

    instance.on('scroll', onScroll)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // Publicar la instancia creada en el efecto (sistema externo) al contexto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.off('scroll', onScroll)
      instance.destroy()
      setLenis(null)
    }
  }, [reduced])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
