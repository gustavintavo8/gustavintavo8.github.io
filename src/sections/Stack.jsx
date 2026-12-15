import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import ScrollVelocity from '../components/bits/ScrollVelocity.jsx'
import { stack, ribbonRows } from '../data/stack.js'
import './stack.css'

const MEDIA = {
  move: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

const STAGGER = 0.07 // s entre capacidades

export default function Stack() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const names = gsap.utils.toArray('.stack__name', root)
      const tools = gsap.utils.toArray('.stack__tools', root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions
        // 'max': también entra si se recarga la página más abajo.
        const enter = { trigger: root.querySelector('.stack__list'), start: 'top 80%', end: 'max', once: true }

        if (reduce) {
          const all = [...names, ...tools]
          gsap.set(all, { opacity: 0 })
          ScrollTrigger.create({
            ...enter,
            onEnter: () => gsap.to(all, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' }),
          })
          return
        }

        // Cada título sube desde debajo de su máscara; las herramientas aparecen después.
        gsap.set(names, { yPercent: 100 })
        gsap.set(tools, { opacity: 0 })
        ScrollTrigger.create({
          ...enter,
          onEnter: () => {
            gsap.to(names, { yPercent: 0, duration: 0.9, ease: 'out', stagger: STAGGER, clearProps: 'transform' })
            gsap.to(tools, { opacity: 1, duration: 0.6, ease: 'out', stagger: STAGGER, delay: 0.35, clearProps: 'opacity' })
          },
        })
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="stack" className="stack" aria-labelledby="stack-title">
      <h2 id="stack-title" className="stack__title">
        Stack
      </h2>

      <dl className="stack__list">
        {stack.map((cap) => (
          <div key={cap.title} className="stack__row">
            <dt className="stack__line">
              <span className="stack__mask">
                <span className="stack__name">{cap.title}</span>
              </span>
            </dt>
            <dd className="stack__tools">{cap.items.join(', ')}</dd>
          </div>
        ))}
      </dl>

      {/* Duplicado decorativo de la lista de arriba: fuera del árbol de accesibilidad. */}
      <div className="stack__ribbon" aria-hidden="true">
        <ScrollVelocity texts={ribbonRows} velocity={70} gap={56} />
      </div>
    </section>
  )
}
