import { Fragment, useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { useLenis } from '../motion/SmoothScroll.jsx'
import { projects } from '../data/projects.js'
import './projects.css'

// Medidas reales de cada captura (sin saltos de maquetación) y su texto alternativo.
const SHOTS = {
  '/projects/legaldev-home.png': {
    width: 1440,
    height: 900,
    alt: 'Portada de LegalDev: «Tu código, frente a la ley.» junto a una cita de la guía de cookies de la AEPD subrayada en el texto oficial',
  },
  '/projects/legaldev-reglas.png': {
    width: 1440,
    height: 750,
    alt: 'Cómo llega LegalDev a cada obligación: el cuestionario del proyecto en JSON y las reglas que descartan o garantizan cada norma',
  },
  '/projects/pachagas-inicio.png': {
    width: 1031,
    height: 546,
    alt: 'Inicio de PachagasApp: partidos, goles y puesto en el ranking del jugador, y el próximo partido al que está apuntado',
  },
  '/projects/pachagas-login.png': {
    width: 1440,
    height: 900,
    alt: 'Pantalla de acceso de PachagasApp, con la marca Pachanga en grande',
  },
}

const NEW_TAB = '(se abre en una pestaña nueva)'

// Escritorio con movimiento: pin y apilado. Móvil: solo el revelado. Reducido: fundido corto.
const MEDIA = {
  stack: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  flow: '(max-width: 767.98px) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

const SHRINK = 0.92
const VEIL = 0.6 // el panel de atrás se oscurece (texto e imágenes quedan a ~40 %)

export default function Projects() {
  const rootRef = useRef(null)
  const lenis = useLenis()
  const lenisRef = useRef(lenis)

  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useGSAP(
    () => {
      const root = rootRef.current
      const panels = gsap.utils.toArray('.work__panel', root)

      const mm = gsap.matchMedia()
      mm.add(MEDIA, (ctx) => {
        const { stack, reduce } = ctx.conditions
        const cleanups = []

        panels.forEach((panel, i) => {
          const frames = panel.querySelectorAll('.work__frame')
          const imgs = panel.querySelectorAll('.work__frame img')
          // 'max': también entra si se recarga la página más abajo.
          const enter = { trigger: panel, start: 'top 75%', end: 'max', once: true }

          if (reduce) {
            gsap.set(frames, { opacity: 0 })
            ScrollTrigger.create({
              ...enter,
              onEnter: () => gsap.to(frames, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' }),
            })
            return
          }

          // Capturas: se descubren de abajo arriba mientras la imagen se asienta.
          gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' })
          gsap.set(imgs, { scale: 1.06 })
          ScrollTrigger.create({
            ...enter,
            onEnter: () => {
              gsap.to(frames, {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1,
                ease: 'out',
                stagger: 0.12,
                clearProps: 'clipPath',
              })
              gsap.to(imgs, { scale: 1, duration: 1.2, ease: 'out', stagger: 0.12, clearProps: 'transform' })
            },
          })

          // Apilado: el panel queda fijo y el siguiente sube por encima; el último no se fija
          // (nada se apila sobre él) y lo que sigue a la sección entra en flujo normal.
          const next = panels[i + 1]
          if (!stack || !next) return
          const sheet = panel.querySelector('.work__sheet')
          const veil = panel.querySelector('.work__veil')
          const tall = () => panel.offsetHeight > window.innerHeight + 1
          // Centro de la parte visible mientras está fijo (si es más alto que la ventana, se fija
          // por abajo para que se lea entero antes de que lo tape el siguiente).
          const origin = () =>
            `50% ${tall() ? panel.offsetHeight - window.innerHeight / 2 : panel.offsetHeight / 2}px`

          gsap.set(sheet, { willChange: 'transform' })
          const recede = gsap
            .timeline({ defaults: { ease: 'none' } })
            .fromTo(
              sheet,
              { scale: 1, transformOrigin: origin },
              { scale: SHRINK, transformOrigin: origin, immediateRender: false },
              0,
            )
            .fromTo(veil, { opacity: 0 }, { opacity: VEIL, immediateRender: false }, 0)

          const pin = ScrollTrigger.create({
            trigger: panel,
            start: () => (tall() ? 'bottom bottom' : 'top top'),
            endTrigger: next,
            end: 'top top',
            pin: true,
            pinSpacing: false,
            scrub: true,
            animation: recede,
            invalidateOnRefresh: true,
          })

          // Teclado: si el foco entra en un panel que ya tapa el siguiente, se vuelve al punto
          // en que se lee entero (si no, el foco quedaría debajo del otro panel).
          const onFocusIn = (event) => {
            if (!event.target.matches?.(':focus-visible')) return
            requestAnimationFrame(() => {
              if (window.scrollY <= pin.start + 1) return
              const l = lenisRef.current
              if (l) l.scrollTo(pin.start, { immediate: true, force: true })
              else window.scrollTo(0, pin.start)
            })
          }
          panel.addEventListener('focusin', onFocusIn)
          cleanups.push(() => panel.removeEventListener('focusin', onFocusIn))
        })

        return () => cleanups.forEach((fn) => fn())
      })

      // El pin depende de todo lo que hay encima: si la página cambia de alto después del último
      // cálculo (la fuente, el token que se descifra al entrar y cambia de líneas…), los inicios
      // quedan desfasados y el panel saltaría al fijarse. Se recalcula al cambiar el alto.
      let lastHeight = 0
      let timer = 0
      const ro = new ResizeObserver(([entry]) => {
        const height = Math.round(entry.contentRect.height)
        if (height === lastHeight) return
        const first = lastHeight === 0
        lastHeight = height
        if (first) return
        clearTimeout(timer)
        timer = setTimeout(() => ScrollTrigger.refresh(), 150)
      })
      ro.observe(document.body)

      return () => {
        ro.disconnect()
        clearTimeout(timer)
        mm.revert()
      }
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="proyectos" className="work" aria-labelledby="proyectos-title">
      <h2 id="proyectos-title" className="work__title">
        Proyectos
      </h2>

      {projects.map((project, i) => (
        <article
          key={project.slug}
          className="work__panel"
          aria-labelledby={`proyecto-${project.slug}`}
          style={{ zIndex: i + 1 }}
        >
          <div className="work__sheet">
            <header className="work__head">
              <h3 id={`proyecto-${project.slug}`} className="work__name">
                {project.name}
              </h3>
              <p className="work__tagline">{project.tagline}</p>
              <p className="work__year">{project.year}</p>
            </header>

            <div className="work__shots">
              {project.shots.map((src, k) => {
                const shot = SHOTS[src]
                return (
                  <div key={src} className={`work__frame ${k === 0 ? 'work__frame--main' : 'work__frame--aside'}`}>
                    <img
                      src={src}
                      alt={shot?.alt ?? ''}
                      width={shot?.width}
                      height={shot?.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )
              })}
            </div>

            <div className="work__body">
              <p className="work__desc">{project.description}</p>
              <ul className="work__highlights">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="work__stack">
                {/* Texto corrido con comas; cada tecnología no se parte entre líneas («gpt-oss-120b»). */}
                {project.stack.map((tech, k) => (
                  <Fragment key={tech}>
                    {k > 0 && ', '}
                    <span className="work__tech">{tech}</span>
                  </Fragment>
                ))}
              </p>
              <div className="work__actions">
                <a className="btn btn--acid" href={project.demo} target="_blank" rel="noopener noreferrer">
                  Ver demo
                  <span className="sr-only">
                    {' '}
                    de {project.name} {NEW_TAB}
                  </span>
                </a>
                <a className="work__code" href={project.repo} target="_blank" rel="noopener noreferrer">
                  Ver código
                  <span className="sr-only">
                    {' '}
                    de {project.name} {NEW_TAB}
                  </span>
                </a>
              </div>
            </div>

            <span className="work__veil" aria-hidden="true" />
          </div>
        </article>
      ))}
    </section>
  )
}
