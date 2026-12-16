import { useFitText } from '../motion/useFitText.js'
import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from '../motion/gsap.js'
import './site-footer.css'

const REFRESH_MS = 150

export default function SiteFooter() {
  const footerRef = useRef(null)
  const nameRef = useRef(null)
  useFitText(nameRef)

  // El pie va fijo bajo el contenido: el contenido reserva su alto con --footer-h. Si cambia,
  // cambia el alto de la página y los ScrollTrigger se recalculan (una vez, al asentarse).
  useLayoutEffect(() => {
    const el = footerRef.current
    const root = document.documentElement
    let height = el.offsetHeight
    let timer = 0
    root.style.setProperty('--footer-h', `${height}px`)
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight === height) return
      height = el.offsetHeight
      root.style.setProperty('--footer-h', `${height}px`)
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), REFRESH_MS)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      clearTimeout(timer)
      root.style.removeProperty('--footer-h')
    }
  }, [])

  return (
    <footer ref={footerRef} className="site-footer">
      <p ref={nameRef} className="site-footer__name">
        GUSTAVO SOBRADO
      </p>
      <p className="site-footer__legal">© {new Date().getFullYear()} Gustavo Sobrado Aller</p>
    </footer>
  )
}
