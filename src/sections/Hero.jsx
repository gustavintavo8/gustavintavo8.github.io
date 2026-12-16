import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../motion/gsap.js'
import { B64URL_CHARS, scrambleTo } from '../motion/scramble.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import { useProximityWeight } from '../motion/useProximityWeight.js'
import { useToken } from '../lib/TokenProvider.jsx'
import { tokenLengths } from '../lib/token.js'
import './hero.css'

const LINES = ['GUSTAVO', 'SOBRADO']
const FINALS = [...LINES.join('')]
const MOBILE = '(max-width: 640px)' // la misma consulta que en hero.css
const FONT = '620 1em "Bricolage Grotesque Variable"'
const FONT_WAIT = 1500 // ms como mucho esperando a la fuente antes de arrancar
const COPIED_MS = 1600
const SWAP_MS = 45 // cada cuánto cambian los caracteres aleatorios (como scrambleTo)

// Entrada: orden y duraciones del brief; posiciones (s) del prototipo aprobado.
const AT = { line1: 0.25, line2: 0.36, letters: 0.25, seam: 0.7, chrome: 1.55 }
const TOKEN_MS = 650
const REISSUE_MS = 500
const LETTER_DELAY = 0.45
const LETTER_STEP = 0.06

// La entrada completa se ve una vez por carga; al volver a «/» la portada ya está en reposo.
let introPlayed = false

const randomChar = () => B64URL_CHARS[Math.floor(Math.random() * B64URL_CHARS.length)]

// Longitud del token real (cabecera.payload.firma) para el marcador mientras se emite.
const LENGTHS = tokenLengths()
const TOKEN_LENGTH = LENGTHS.header + LENGTHS.payload + LENGTHS.signature + 2
const placeholder = () => Array.from({ length: TOKEN_LENGTH }, randomChar).join('')

// Ancho del viewport de layout (como la unidad vw), sin contar un desbordamiento horizontal.
const vw = () => document.documentElement.clientWidth

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const fontsSettled = () => Promise.resolve(document.fonts?.ready).catch(() => {})

function fontLoaded() {
  if (!document.fonts?.load) return Promise.resolve(true)
  return document.fonts.load(FONT, 'GUSTAVOSBRD').then(
    () => true,
    () => true,
  )
}

function NameLines({ hidden }) {
  return LINES.map((word, li) => (
    <span className="hero__line" data-line={li} key={word} aria-hidden={hidden || undefined}>
      <span className="hero__line-inner">
        {[...word].map((ch, i) => (
          <span className="hero__ch" key={i}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  ))
}

export default function Hero() {
  const heroRef = useRef(null)
  const codeRef = useRef(null)
  const lettersRef = useRef([])
  const copiedTimer = useRef(0)
  const reduced = usePrefersReducedMotion()
  const { token } = useToken()
  const [copied, setCopied] = useState(false)
  const [weightReady, setWeightReady] = useState(false)

  // Línea del token: su <code> se escribe solo desde aquí (fuera de React).
  const tokenRef = useRef(token)
  const tokenLine = useRef({ live: false, shown: null, ctl: null })

  const showToken = useCallback((duration) => {
    const el = codeRef.current
    const line = tokenLine.current
    if (!el) return
    line.live = true
    const t = tokenRef.current
    if (!t) {
      if (line.shown === null) {
        el.textContent = placeholder()
        line.shown = ''
      }
      return
    }
    if (line.shown === t.raw) return
    line.ctl?.abort()
    const ctl = new AbortController()
    line.ctl = ctl
    line.shown = t.raw
    scrambleTo(el, t.raw, { duration: duration || 1, reduced: !duration, signal: ctl.signal })
  }, [])

  // Token que llega tarde (tras el marcador) o que se vuelve a emitir.
  useEffect(() => {
    tokenRef.current = token
    const line = tokenLine.current
    if (!token || !line.live) return
    const first = !line.shown
    showToken(reduced ? 0 : first ? TOKEN_MS : REISSUE_MS)
  }, [token, reduced, showToken])

  useEffect(() => {
    const line = tokenLine.current
    const timer = copiedTimer
    return () => {
      line.ctl?.abort()
      clearTimeout(timer.current)
    }
  }, [])

  useGSAP(
    () => {
      const hero = heroRef.current
      const q = gsap.utils.selector(hero)
      const tops = q('.hero__layer--top .hero__ch')
      const lows = q('.hero__layer--low .hero__ch')
      const pairs = tops.map((top, i) => [top, lows[i]])
      lettersRef.current = pairs

      const [topLayer] = q('.hero__layer--top')
      const [lowLayer] = q('.hero__layer--low')
      const [tokenBtn] = q('.hero__token')
      const [foot] = q('.hero__foot')
      const header = document.querySelector('[data-site-header]')
      const chrome = [header, foot].filter(Boolean)
      let cancelled = false

      const writeLetter = (i, ch) => {
        pairs[i][0].textContent = ch
        pairs[i][1].textContent = ch
      }
      const restoreLetters = () => FINALS.forEach((ch, i) => writeLetter(i, ch))

      // Ancho fijo por letra (en em, sigue al tamaño en vw): el descifrado y el peso
      // por proximidad no mueven la línea.
      const lockWidths = () => {
        pairs.forEach(([a, b]) => {
          a.style.width = ''
          b.style.width = ''
          a.style.fontWeight = ''
          b.style.fontWeight = ''
        })
        restoreLetters()
        const size = parseFloat(getComputedStyle(tops[0]).fontSize)
        const widths = tops.map((el) => el.getBoundingClientRect().width / size)
        pairs.forEach(([a, b], i) => {
          const w = `${widths[i].toFixed(4)}em`
          a.style.width = w
          b.style.width = w
        })
      }

      if (reduced) {
        // Sin desplazamientos ni descifrado: todo en su sitio, un fundido breve.
        showToken(0)
        gsap.from([...q('.hero__name'), tokenBtn, ...chrome], {
          autoAlpha: 0,
          duration: 0.2,
          ease: 'out',
          clearProps: 'opacity,visibility',
        })
        return undefined
      }

      // Al salir la portada, las dos líneas se separan en X (las dos copias a la vez).
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(q('.hero__line[data-line="0"]'), { x: () => -0.12 * vw() }, 0)
        .to(q('.hero__line[data-line="1"]'), { x: () => 0.12 * vw() }, 0)

      if (introPlayed) {
        showToken(0)
        fontsSettled().then(() => {
          if (cancelled) return
          lockWidths()
          setWeightReady(true)
        })
        return () => {
          cancelled = true
        }
      }

      // ---------- Entrada ----------
      const rest = window.matchMedia(MOBILE).matches ? 46 : 50
      const inners1 = q('.hero__line[data-line="0"] > .hero__line-inner')
      const inners2 = q('.hero__line[data-line="1"] > .hero__line-inner')
      // y: 0 junto a yPercent: así GSAP no hereda un translate previo como px.
      gsap.set([...inners1, ...inners2], { y: 0, yPercent: 108, willChange: 'transform' })

      let fontsLate = false
      const shown = FINALS.map(() => true)
      let lastSwap = -Infinity
      const letters = { t: 0 }
      const lettersEnd = LETTER_DELAY + LETTER_STEP * (FINALS.length - 1)

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'out' },
        onComplete: () => {
          introPlayed = true
          const settle = fontsLate ? fontsSettled() : Promise.resolve()
          settle.then(() => {
            if (cancelled) return
            if (fontsLate) lockWidths()
            setWeightReady(true)
          })
        },
      })

      tl.to(inners1, { yPercent: 0, duration: 1, clearProps: 'transform,willChange' }, AT.line1)
        .to(inners2, { yPercent: 0, duration: 1, clearProps: 'transform,willChange' }, AT.line2)
        .to(
          letters,
          {
            t: lettersEnd,
            duration: lettersEnd,
            ease: 'none',
            onUpdate: () => {
              const t = letters.t
              const swap = Math.abs(t - lastSwap) * 1000 >= SWAP_MS
              if (swap) lastSwap = t
              for (let i = 0; i < FINALS.length; i++) {
                if (t >= LETTER_DELAY + i * LETTER_STEP) {
                  if (!shown[i]) {
                    writeLetter(i, FINALS[i])
                    shown[i] = true
                  }
                } else if (swap) {
                  writeLetter(i, randomChar())
                  shown[i] = false
                }
              }
            },
          },
          AT.letters,
        )
        .fromTo(
          topLayer,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          { clipPath: `inset(0% 0% ${100 - rest}% 0%)`, duration: 1.1, ease: 'inOut', clearProps: 'clipPath' },
          AT.seam,
        )
        .fromTo(
          lowLayer,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: `inset(${rest}% 0% 0% 0%)`, duration: 1.1, ease: 'inOut', clearProps: 'clipPath' },
          AT.seam,
        )
        .from(
          chrome,
          { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08, clearProps: 'opacity,visibility,transform' },
          AT.chrome,
        )

      // Marcador del token ya desde el primer fotograma, sin esperar a la fuente. No marca la
      // línea como viva: el descifrado sigue esperando a que arranque la entrada.
      const line = tokenLine.current
      if (line.shown === null && codeRef.current) {
        codeRef.current.textContent = placeholder()
        line.shown = ''
      }

      // Arranca con la fuente cargada (medidas reales); si tarda, no se espera más de FONT_WAIT.
      Promise.race([fontLoaded(), wait(FONT_WAIT).then(() => false)])
        .then((loaded) => {
          if (cancelled) return
          fontsLate = !loaded
          lockWidths()
          FINALS.forEach((_, i) => {
            writeLetter(i, randomChar())
            shown[i] = false
          })
          showToken(TOKEN_MS)
          tl.play()
        })
        .catch(() => {
          if (cancelled) return
          restoreLetters()
          showToken(0)
          tl.progress(1)
        })

      return () => {
        cancelled = true
        restoreLetters()
      }
    },
    { scope: heroRef, dependencies: [reduced], revertOnUpdate: true },
  )

  useProximityWeight(lettersRef, { base: 620, max: 800, radius: 280, enabled: weightReady })

  const copy = () => {
    const raw = token?.raw
    if (!raw) return
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(raw))
      .then(
        () => {
          setCopied(true)
          clearTimeout(copiedTimer.current)
          copiedTimer.current = setTimeout(() => setCopied(false), COPIED_MS)
        },
        () => {}, // sin portapapeles (o denegado): no se anuncia nada
      )
  }

  return (
    <section ref={heroRef} className="hero">
      <div className="hero__layer hero__layer--top">
        <h1 className="hero__name" aria-label="Gustavo Sobrado">
          <NameLines hidden />
        </h1>
      </div>
      <div className="hero__layer hero__layer--low" aria-hidden="true">
        <div className="hero__name">
          <NameLines />
        </div>
      </div>

      <button
        type="button"
        className="hero__token"
        aria-label="Copiar token"
        disabled={!token}
        data-copied={copied ? '' : undefined}
        onClick={copy}
      >
        <code ref={codeRef} className="hero__token-raw" />
        <code className="hero__token-msg" aria-hidden="true">
          Token copiado
        </code>
      </button>
      <p className="sr-only" role="status">
        {copied ? 'Token copiado' : ''}
      </p>

      <div className="hero__foot">
        <p className="hero__lede">
          Desarrollador backend .NET en Kirey: construyo la identidad digital de los fans de Sportian
          y productos que ya están en producción.
        </p>
        <Link className="hero__hint" to="#token">
          Descifra tu token
        </Link>
      </div>
    </section>
  )
}
