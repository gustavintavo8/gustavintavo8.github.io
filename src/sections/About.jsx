import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import Highlight from '../components/Highlight.jsx'
import './about.css'

export default function About() {
  const rootRef = useRef(null)
  const reduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      const root = rootRef.current
      const wrap = root.querySelector('.about__wrap')
      const layer = root.querySelector('.about__hl')
      const marks = gsap.utils.toArray('[data-hl]', root)
      let tweens = []
      let dead = false

      // Una barra plana por línea de cada rotulado, medida sobre el texto ya maquetado.
      const build = () => {
        if (dead) return
        tweens.forEach((tl) => {
          tl.scrollTrigger?.kill()
          tl.kill()
        })
        tweens = []
        const base = wrap.getBoundingClientRect()
        const bars = []
        marks.forEach((mark) => {
          const own = [...mark.getClientRects()]
            .filter((rc) => rc.width > 0)
            .map((rc) => {
              const bar = document.createElement('span')
              bar.className = 'about__bar'
              bar.style.left = `${rc.left - base.left}px`
              bar.style.top = `${rc.top - base.top}px`
              bar.style.width = `${rc.width}px`
              bar.style.height = `${rc.height}px`
              return bar
            })
          bars.push({ mark, own })
        })
        layer.replaceChildren(...bars.flatMap((b) => b.own))
        if (reduced) return // pintado del todo, sin recorrido

        bars.forEach(({ mark, own }) => {
          gsap.set(own, { scaleX: 0, transformOrigin: 'left center' })
          const tl = gsap.timeline({
            scrollTrigger: { trigger: mark, start: 'top 70%', end: 'bottom 45%', scrub: true },
          })
          // Líneas en secuencia: cada una ocupa su tramo del recorrido.
          tl.to(own, { scaleX: 1, ease: 'none', duration: 1, stagger: 1 })
          tweens.push(tl)
        })
        ScrollTrigger.refresh()
      }

      build()
      let raf = 0
      let lastW = wrap.getBoundingClientRect().width
      const rebuild = () => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(build)
      }
      // Solo cambios reales de ancho (el primer aviso del observador no cuenta).
      const ro = new ResizeObserver(() => {
        const w = wrap.getBoundingClientRect().width
        if (Math.abs(w - lastW) < 0.5) return
        lastW = w
        rebuild()
      })
      ro.observe(wrap)
      if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(rebuild, () => {})

      return () => {
        dead = true
        cancelAnimationFrame(raf)
        ro.disconnect()
        tweens.forEach((tl) => {
          tl.scrollTrigger?.kill()
          tl.kill()
        })
        layer.replaceChildren()
      }
    },
    { scope: rootRef, dependencies: [reduced], revertOnUpdate: true },
  )

  return (
    <section ref={rootRef} id="sobre-mi" className="about" aria-labelledby="sobre-mi-title">
      <h2 id="sobre-mi-title" className="about__title">
        Sobre mí
      </h2>

      <div className="about__wrap">
        <span className="about__hl" aria-hidden="true" />
        <div className="about__body">
          <p>
            Estudio Ingeniería Informática en Tecnologías de la Información en la{' '}
            <Highlight>Universidad de Oviedo</Highlight> (EPI Gijón).
          </p>
          <p>
            Mi filosofía es simple: no me basta con que el código funcione, necesito{' '}
            <Highlight>entender el porqué</Highlight>. Me apasiona desgranar sistemas complejos, desde
            la gestión de memoria en C hasta la arquitectura de microservicios.
          </p>
          <p>
            Trabajo como desarrollador backend .NET en <Highlight>Kirey</Highlight>, en la identidad
            digital de los fans del proyecto Sportian:{' '}
            <Highlight>OAuth 2.0 / OpenID Connect</Highlight>, CIAM y <Highlight>Azure</Highlight>.
            Fuera del trabajo construyo APIs con IA (RAG, function calling) y aplicaciones full-stack
            con Python y Next.js.
          </p>
          <p>
            <Highlight>Matrícula de Honor</Highlight> en Inteligencia de Negocio & IA y Top Performance
            en Arquitectura & Estructuras de Datos.
          </p>
          <p>
            <Highlight as="a" href="#contacto">
              ¿Hablamos?
            </Highlight>
          </p>
        </div>
      </div>
    </section>
  )
}
