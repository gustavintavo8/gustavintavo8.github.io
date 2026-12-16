import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { useFitText } from '../motion/useFitText.js'
import Magnet from '../components/bits/Magnet.jsx'
import './contact.css'

const MEDIA = {
  move: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

const EMAIL = 'gustavintavo1202@gmail.com'
const [EMAIL_USER, EMAIL_HOST] = EMAIL.split('@')

const clock = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'Europe/Madrid',
  hour: '2-digit',
  minute: '2-digit',
})
const now = () => clock.format(new Date())

// Hora de Madrid, actualizada justo al cambiar el minuto. Cada espera se recalcula hasta el
// siguiente minuto (un intervalo fijo se iría desfasando) y al volver a la pestaña se corrige
// enseguida (los temporizadores de una pestaña oculta se retrasan).
function useMadridTime() {
  const [time, setTime] = useState(now)
  useEffect(() => {
    let timer = 0
    const tick = () => {
      setTime(now())
      clearTimeout(timer)
      timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 20)
    }
    const onVisible = () => {
      if (!document.hidden) tick()
    }
    timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 20)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return time
}

export default function Contact() {
  const rootRef = useRef(null)
  const emailRef = useRef(null)
  const time = useMadridTime()
  useFitText(emailRef)

  useGSAP(
    () => {
      const root = rootRef.current
      const title = root.querySelector('.contact__title-line')
      const email = root.querySelector('.contact__email-enter')
      const foot = root.querySelector('.contact__foot')
      const mm = gsap.matchMedia()

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions
        const enter = {
          trigger: root,
          start: 'top 60%',
          end: 'max',
          once: true,
        }

        if (reduce) {
          const all = [title, email, foot]
          gsap.set(all, { opacity: 0 })
          ScrollTrigger.create({
            ...enter,
            onEnter: () =>
              gsap.to(all, {
                opacity: 1,
                duration: 0.2,
                ease: 'out',
                clearProps: 'opacity',
              }),
          })
          return
        }

        gsap.set(title, { yPercent: 100 })
        gsap.set([email, foot], { opacity: 0, y: 40 })
        ScrollTrigger.create({
          ...enter,
          onEnter: () => {
            gsap
              .timeline()
              .to(title, {
                yPercent: 0,
                duration: 0.9,
                ease: 'out',
                clearProps: 'transform',
              })
              .to(
                email,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.8,
                  ease: 'out',
                  clearProps: 'opacity,transform',
                },
                0.2,
              )
              .to(
                foot,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.7,
                  ease: 'out',
                  clearProps: 'opacity,transform',
                },
                0.4,
              )
          },
        })
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="contacto" className="contact" aria-labelledby="contacto-title">
      <h2 id="contacto-title" className="contact__title">
        <span className="contact__mask">
          <span className="contact__title-line">¿Hablamos?</span>
        </span>
      </h2>

      <div className="contact__middle">
        <Magnet className="contact__email-wrap">
          <div className="contact__email-enter">
            <a href={`mailto:${EMAIL}`} className="contact__email" aria-label={EMAIL}>
              {/* En móvil parte en dos líneas por el <wbr> (un corte blando): al copiar sale
                  la dirección seguida, sin salto de línea. */}
              <span ref={emailRef} className="contact__email-text" aria-hidden="true">
                {EMAIL_USER}
                <wbr />@{EMAIL_HOST}
              </span>
            </a>
          </div>
        </Magnet>
      </div>

      <div className="contact__foot">
        <p className="contact__place">
          Mieres, Asturias, <time dateTime={time}>{time}</time>
        </p>
        <ul className="contact__links">
          <li>
            <a
              className="site-link"
              href="https://www.linkedin.com/in/gustavosobrado"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </li>
          <li>
            <a className="site-link" href="https://github.com/gustavintavo8" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="site-link" href="/cv-gustavo-sobrado.pdf" download>
              Descargar CV
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
