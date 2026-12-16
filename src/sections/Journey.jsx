import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { now, timeline } from '../data/timeline.js'
import './journey.css'

const MEDIA = {
  move: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

const STAGGER = 0.06 // s entre elementos de un mismo lote

export default function Journey() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const groups = ['.journey__now-item', '.journey__row'].map((sel) => gsap.utils.toArray(sel, root))
      const mm = gsap.matchMedia()

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions
        const from = reduce ? { opacity: 0 } : { opacity: 0, y: 20 }
        const to = reduce
          ? { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' }
          : { opacity: 1, y: 0, duration: 0.6, ease: 'out', stagger: STAGGER, clearProps: 'opacity,transform' }

        groups.forEach((items) => {
          gsap.set(items, from)
          // Lotes: lo que entra a la vez se escalona; cada elemento dispara una sola vez.
          ScrollTrigger.batch(items, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => gsap.to(batch, to),
          })
        })
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="trayectoria" className="journey" aria-labelledby="trayectoria-title">
      <h2 id="trayectoria-title" className="journey__title">
        Trayectoria
      </h2>

      <div className="journey__grid">
        <div className="journey__now">
          <h3 className="journey__now-title">Ahora mismo</h3>
          <ul className="journey__now-list">
            {now.map((n) => (
              <li key={n.label} className="journey__now-item">
                <strong className="journey__now-label">{n.label}:</strong> {n.text}
              </li>
            ))}
          </ul>
        </div>

        <ol className="journey__list">
          {timeline.map((t) => (
            <li key={`${t.year}-${t.title}`} className="journey__row">
              <div className="journey__what">
                <h3 className="journey__milestone">{t.title}</h3>
                <p className="journey__sub">{t.subtitle}</p>
              </div>
              <p className="journey__date">
                <time dateTime={t.datetime}>{t.year}</time>
                {t.until && ` — ${t.until}`}
              </p>
              <p className="journey__desc">{t.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
