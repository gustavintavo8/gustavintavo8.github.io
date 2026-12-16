import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { stats } from '../data/stats.js'
import './stats.css'

const MEDIA = {
  count: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

const COUNT = 1.2 // s
const STAGGER = 0.08 // s entre filas

const finalText = (s) => `${s.prefix ?? ''}${s.value}${s.suffix ?? ''}`

export default function Stats() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const rows = gsap.utils.toArray('.stats__row', root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions
        // 'max': también entra si se recarga la página más abajo.
        const enter = { trigger: root.querySelector('.stats__list'), start: 'top 80%', end: 'max', once: true }

        if (reduce) {
          const nums = root.querySelectorAll('.stats__num')
          gsap.set(nums, { opacity: 0 })
          ScrollTrigger.create({
            ...enter,
            onEnter: () => gsap.to(nums, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' }),
          })
          return
        }

        // Cada fila cuenta escribiendo en un nodo de texto; el valor final sigue en el DOM
        // (texto solo para lectores) todo el rato. Cada cifra lleva sus datos en data-*.
        const targets = rows.map((row) => {
          const count = row.querySelector('.stats__count')
          const node = count.firstChild
          const { prefix = '', suffix = '' } = count.dataset
          const value = Number(count.dataset.value)
          node.nodeValue = `${prefix}0${suffix}`
          return { node, prefix, suffix, value }
        })

        ScrollTrigger.create({
          ...enter,
          onEnter: () => {
            targets.forEach((t, i) => {
              const state = { n: 0 }
              gsap.to(state, {
                n: t.value,
                duration: COUNT,
                ease: 'out',
                delay: i * STAGGER,
                onUpdate: () => {
                  t.node.nodeValue = `${t.prefix}${Math.round(state.n)}${t.suffix}`
                },
                onComplete: () => {
                  t.node.nodeValue = `${t.prefix}${t.value}${t.suffix}`
                },
              })
            })
          },
        })

        return () => {
          targets.forEach((t) => {
            t.node.nodeValue = `${t.prefix}${t.value}${t.suffix}`
          })
        }
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="cifras" className="stats" aria-labelledby="cifras-title">
      <h2 id="cifras-title" className="stats__title">
        En cifras
      </h2>

      <dl className="stats__list">
        {stats.map((s) => {
          const text = finalText(s)
          return (
            <div key={`${s.label}-${s.context}`} className="stats__row">
              <dt className="stats__what">
                <span className="stats__label">{s.label}</span>
                <span className="stats__context">{s.context}</span>
              </dt>
              <dd className="stats__num">
                <span className="sr-only">{s.spoken ?? text}</span>
                <span
                  className="stats__count"
                  aria-hidden="true"
                  data-value={s.value}
                  data-prefix={s.prefix ?? ''}
                  data-suffix={s.suffix ?? ''}
                  style={{ minWidth: `${text.length}ch` }}
                >
                  {text}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
