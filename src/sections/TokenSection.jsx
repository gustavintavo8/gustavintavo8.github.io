import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { B64URL_CHARS, scrambleFrame, scrambleTo } from '../motion/scramble.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import { useToken } from '../lib/TokenProvider.jsx'
import { tokenLengths } from '../lib/token.js'
import { identityClaims } from '../data/identity.js'
import './token.css'

const COPIED_MS = 1600
const ENTER_MS = 650 // descifrado de la entrada
const CHANGE_MS = 400 // al emitir otro token
const STAGGER = 0.08 // s entre claims al entrar

const ROWS = ['name', 'role', 'org', 'loc', 'picture', 'aud', 'iat', 'exp']
const SEGMENTS = ['header', 'payload', 'signature']
// Mismo largo que el token que llegará: el bloque no cambia de alto al llegar ni al descifrar.
const PLACEHOLDER_LEN = tokenLengths()
const CHARS = B64URL_CHARS

const pad = (n) => String(n).padStart(2, '0') // taste-skill-ignore: minutos y segundos de la cuenta atrás
const fmtTime = (s) =>
  new Date(s * 1000).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

function remaining(token) {
  const sec = Math.max(0, token.claims.exp - Math.floor(Date.now() / 1000))
  return sec === 0 ? 'Caducado' : `Caduca en ${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`
}

// Texto final de cada fila (null = aún no hay token). `exp` va aparte: es una cuenta atrás viva.
function finals(token) {
  const claims = token?.claims ?? identityClaims
  return {
    name: claims.name,
    role: claims.role,
    org: claims.org,
    loc: claims.loc,
    aud: 'Tú, que estás leyendo esto',
    iat: token ? `Hoy a las ${fmtTime(token.claims.iat)}` : null,
    exp: token ? remaining(token) : null,
    header: token?.header ?? null,
    payload: token?.payload ?? null,
    signature: token?.signature ?? null,
  }
}

// Lectura accesible del texto: `exp` no se anuncia segundo a segundo.
function spoken(token, key, value) {
  if (key === 'exp') return token ? `Caduca a las ${fmtTime(token.claims.exp)}` : ''
  return value ?? ''
}

const noise = (n) => Array.from({ length: n }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')
// Con el texto final conocido, ruido del mismo largo que conserva sus espacios (se parte igual).
const placeholderFor = (key, final) =>
  final ? scrambleFrame(final, 0) : noise(PLACEHOLDER_LEN[key] ?? 14)

const query = (root, key) => root?.querySelector(`[data-key="${key}"]`)

export default function TokenSection() {
  const rootRef = useRef(null)
  const copiedTimer = useRef(0)
  const reduced = usePrefersReducedMotion()
  const { token, reissue } = useToken()
  const [copied, setCopied] = useState(false)

  // Último token para el ScrollTrigger (su callback se crea una sola vez).
  const tokenRef = useRef(token)
  useEffect(() => {
    tokenRef.current = token
  }, [token])

  // Estado imperativo del descifrado (fuera de React: los nodos de texto los escribe scrambleTo).
  const run = useRef({
    entered: false,
    expLive: false,
    shown: new Map(), // clave → texto final ya mostrado (o en camino)
    aborts: new Map(), // clave → AbortController del descifrado en curso
    lit: false, // rotulador pintado
  })

  // Rotulador: una barra plana por línea que ocupa la firma (siguen el ajuste de línea).
  const layoutHighlight = useCallback(() => {
    const root = rootRef.current
    const layer = root?.querySelector('.decoded__hl')
    const seg = query(root, 'signature')
    const pre = root?.querySelector('.decoded__jwt')
    if (!layer || !seg || !pre) return
    const base = pre.getBoundingClientRect()
    const bars = [...seg.getClientRects()]
      .filter((rc) => rc.width > 0)
      .map((rc) => {
        const bar = document.createElement('span')
        bar.className = 'decoded__hl-bar'
        bar.style.left = `${rc.left - base.left}px`
        bar.style.top = `${rc.top - base.top}px`
        bar.style.width = `${rc.width}px`
        bar.style.height = `${rc.height}px`
        return bar
      })
    layer.replaceChildren(...bars)
    if (!run.current.lit) gsap.set(bars, { scaleX: 0 })
  }, [])

  const sweep = useCallback((delay, duration) => {
    const bars = rootRef.current?.querySelectorAll('.decoded__hl-bar')
    if (!bars?.length) return
    run.current.lit = true
    gsap.fromTo(
      bars,
      { scaleX: 0 },
      { scaleX: 1, duration, delay, ease: 'out', stagger: duration * 0.6, overwrite: true },
    )
  }, [])

  const decode = useCallback(
    (tok, { duration, stagger, instant }) => {
      const r = run.current
      const values = finals(tok)
      let order = 0
      let changedSig = false
      for (const key of [...ROWS, ...SEGMENTS]) {
        const node = query(rootRef.current, key)
        const final = values[key]
        if (!node || final == null || r.shown.get(key) === final) continue
        r.aborts.get(key)?.abort()
        // Del largo final ya, aunque su descifrado empiece más tarde (escalonado): así las barras
        // del rotulador se miden enseguida sobre la maquetación final.
        if (!instant && [...node.textContent].length !== [...final].length) {
          node.textContent = scrambleFrame(final, 0)
        }
        const ctl = new AbortController()
        r.aborts.set(key, ctl)
        r.shown.set(key, final)
        if (key === 'signature') changedSig = true
        if (key === 'exp') r.expLive = false
        scrambleTo(node, final, {
          duration,
          delay: order * stagger * 1000,
          reduced: instant,
          signal: ctl.signal,
        }).then(() => {
          if (key !== 'exp' || ctl.signal.aborted) return
          // Al resolver, la hora ya ha avanzado: se recalcula antes de pasar al intervalo vivo.
          const text = remaining(tok)
          node.textContent = text
          r.shown.set('exp', text)
          r.expLive = true
        })
        order += 1
      }
      return changedSig
    },
    [],
  )

  // Marcadores mientras la sección no ha entrado (el texto final siempre está en el sr-only).
  const placeholders = useCallback((tok) => {
    const values = finals(tok)
    for (const key of [...ROWS, ...SEGMENTS]) {
      const node = query(rootRef.current, key)
      if (node && key !== 'picture') node.textContent = placeholderFor(key, values[key])
    }
  }, [])

  // Token nuevo (o primera llegada): antes de entrar solo marcadores; después, descifrado rápido.
  useLayoutEffect(() => {
    const r = run.current
    if (reduced) {
      r.lit = true
      decode(token, { duration: 1, stagger: 0, instant: true })
      r.expLive = !!token
      layoutHighlight()
      return
    }
    if (!r.entered) {
      placeholders(token)
      layoutHighlight()
      return
    }
    const first = !r.shown.has('signature')
    const changedSig = decode(token, {
      duration: first ? ENTER_MS : CHANGE_MS,
      stagger: first ? STAGGER : 0,
      instant: false,
    })
    if (changedSig) {
      layoutHighlight()
      sweep(0, 0.4)
    }
  }, [token, reduced, decode, placeholders, layoutHighlight, sweep])

  // El ajuste de línea cambia con el ancho y al cargar la fuente: las barras se recolocan.
  useEffect(() => {
    const pre = rootRef.current?.querySelector('.decoded__jwt')
    if (!pre) return undefined
    const ro = new ResizeObserver(() => layoutHighlight())
    ro.observe(pre)
    document.fonts?.ready?.then(layoutHighlight, () => {})
    return () => ro.disconnect()
  }, [layoutHighlight])

  // Cuenta atrás: un único intervalo que escribe en un nodo de texto, sin renderizar la sección.
  useEffect(() => {
    if (!token) return undefined
    const id = setInterval(() => {
      const r = run.current
      const node = query(rootRef.current, 'exp')
      if (r.expLive && node) {
        const text = remaining(token)
        if (node.textContent !== text) node.textContent = text
        r.shown.set('exp', text)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [token])

  useEffect(() => {
    const r = run.current
    const timer = copiedTimer
    return () => {
      r.aborts.forEach((ctl) => ctl.abort())
      r.aborts.clear()
      r.shown.clear() // el montaje simulado de StrictMode vuelve a empezar de cero
      r.expLive = false
      clearTimeout(timer.current)
    }
  }, [])

  useGSAP(
    () => {
      const root = rootRef.current
      const r = run.current
      const trigger = { trigger: root, start: 'top 65%', end: 'max', once: true } // 'max': también entra si se recarga más abajo

      if (reduced) {
        // Sin recorridos: un único fundido corto al entrar.
        const targets = root.querySelectorAll('.decoded__jwt, .decoded__claims')
        gsap.set(targets, { opacity: 0 })
        ScrollTrigger.create({
          ...trigger,
          onEnter: () => gsap.to(targets, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' }),
        })
        return undefined
      }

      const photo = root.querySelector('[data-key="picture"] img')
      gsap.set(photo, { clipPath: 'inset(100% 0% 0% 0%)' })

      ScrollTrigger.create({
        ...trigger,
        onEnter: () => {
          r.entered = true
          decode(tokenRef.current, { duration: ENTER_MS, stagger: STAGGER, instant: false })
          layoutHighlight()
          sweep(0.2, 0.7)
          gsap.to(photo, {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.1,
            ease: 'out',
            delay: ROWS.indexOf('picture') * STAGGER,
            clearProps: 'clipPath',
          })
        },
      })
      return () => {
        r.entered = false
        r.lit = false
      }
    },
    { scope: rootRef, dependencies: [reduced], revertOnUpdate: true },
  )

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
        () => {},
      )
  }

  const values = finals(token)
  const claims = token?.claims ?? identityClaims

  return (
    <section ref={rootRef} className="decoded" id="token" aria-labelledby="token-title">
      <div className="decoded__text">
        <h2 id="token-title" className="decoded__title">
          Tu token, descifrado
        </h2>
        <p className="decoded__lede">
          Al entrar, esta web te ha emitido un token firmado, igual que un inicio de sesión con OpenID
          Connect.
          {token?.signed === false
            ? ''
            : ' Pégalo en jwt.io y comprueba la firma con la clave «hablamos».'}
        </p>
        <p className="sr-only">{token ? `Token: ${token.raw}` : ''}</p>
        <pre className="decoded__jwt" aria-hidden="true">
          <span className="decoded__hl" />
          <code>
            <span className="decoded__seg--h" data-key="header" />.
            <span className="decoded__seg--p" data-key="payload" />.
            <span className="decoded__seg--s" data-key="signature" />
          </code>
        </pre>
        <div className="decoded__actions">
          <button type="button" className="btn" disabled={!token} onClick={copy}>
            {copied ? 'Copiado' : 'Copiar token'}
          </button>
          <button type="button" className="btn btn--soft" disabled={!token} onClick={() => reissue()}>
            Emitir otro
          </button>
        </div>
        <p className="sr-only" role="status">
          {copied ? 'Token copiado' : ''}
        </p>
      </div>

      <dl className="decoded__claims">
        {ROWS.map((key) => (
          <Row key={key} name={key}>
            {key === 'picture' ? (
              <span data-key="picture">
                <img
                  className="decoded__photo"
                  src="/tufoto.png"
                  alt="Gustavo Sobrado"
                  width="896"
                  height="1195"
                  loading="lazy"
                  decoding="async"
                />
              </span>
            ) : (
              <>
                <span className="sr-only">{spoken(token, key, values[key]) || claims[key] || ''}</span>
                <span aria-hidden="true" data-key={key} />
              </>
            )}
          </Row>
        ))}
      </dl>
    </section>
  )
}

function Row({ name, children }) {
  return (
    <>
      <dt>
        <code>{name}</code>
      </dt>
      <dd>{children}</dd>
    </>
  )
}
