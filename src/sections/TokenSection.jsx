import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { B64URL_CHARS, scrambleTo } from '../motion/scramble.js'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion.js'
import { useToken } from '../lib/TokenProvider.jsx'
import { identityClaims } from '../data/identity.js'
import './token.css'

const COPIED_MS = 1600
const ENTER_MS = 650 // descifrado de la entrada
const CHANGE_MS = 400 // al emitir otro token
const STAGGER = 0.08 // s entre claims al entrar

const ROWS = ['name', 'role', 'org', 'loc', 'picture', 'aud', 'iat', 'exp']
const SEGMENTS = ['header', 'payload', 'signature']
const PLACEHOLDER_LEN = { header: 36, payload: 300, signature: 43 }
const CHARS = B64URL_CHARS

const pad = (n) => String(n).padStart(2, '0')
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
const placeholderFor = (key, final) =>
  noise(final ? [...final].length : (PLACEHOLDER_LEN[key] ?? 14))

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
  })

  const el = (key) => rootRef.current?.querySelector(`[data-key="${key}"]`)

  const decode = useCallback(
    (tok, { duration, stagger, instant }) => {
      const r = run.current
      const values = finals(tok)
      let order = 0
      let changedSig = false
      for (const key of [...ROWS, ...SEGMENTS]) {
        const node = el(key)
        const final = values[key]
        if (!node || final == null || r.shown.get(key) === final) continue
        r.aborts.get(key)?.abort()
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
          if (key === 'exp' && !ctl.signal.aborted) r.expLive = true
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
      const node = el(key)
      if (node && key !== 'picture') node.textContent = placeholderFor(key, values[key])
    }
  }, [])

  // Token nuevo (o primera llegada): antes de entrar solo marcadores; después, descifrado rápido.
  useLayoutEffect(() => {
    const r = run.current
    if (reduced) {
      decode(token, { duration: 1, stagger: 0, instant: true })
      r.expLive = !!token
      return
    }
    if (!r.entered) {
      placeholders(token)
      return
    }
    const first = !r.shown.has('signature')
    const changedSig = decode(token, {
      duration: first ? ENTER_MS : CHANGE_MS,
      stagger: first ? STAGGER : 0,
      instant: false,
    })
    const mark = el('signature')
    if (changedSig && mark) {
      gsap.fromTo(mark, { '--sweep': 0 }, { '--sweep': 100, duration: 0.5, ease: 'out', overwrite: true })
    }
  }, [token, reduced, decode, placeholders])

  // Cuenta atrás: un único intervalo que escribe en un nodo de texto, sin renderizar la sección.
  useEffect(() => {
    if (!token) return undefined
    const id = setInterval(() => {
      const r = run.current
      const node = el('exp')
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
      if (reduced) return undefined
      const root = rootRef.current
      const r = run.current
      const photo = root.querySelector('[data-key="picture"] img')
      const sig = el('signature')
      gsap.set(sig, { '--sweep': 0 })
      gsap.set(photo, { clipPath: 'inset(100% 0% 0% 0%)' })

      ScrollTrigger.create({
        trigger: root,
        start: 'top 65%',
        end: 'max', // también entra si se recarga más abajo de la sección
        once: true,
        onEnter: () => {
          r.entered = true
          const cur = tokenRef.current
          decode(cur, { duration: ENTER_MS, stagger: STAGGER, instant: false })
          gsap.to(sig, { '--sweep': 100, duration: 1.1, ease: 'out', delay: 0.2 })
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
        <pre className="decoded__jwt">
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
