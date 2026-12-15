import { Link } from 'react-router-dom'

// variant: "hero" en la home, "page" en el resto (hoy se ven igual; la tarea del hero lo ajusta).
export default function SiteHeader({ variant = 'page' }) {
  return (
    <header
      data-site-header
      data-variant={variant}
      className="absolute inset-x-0 top-0 z-40 flex items-center justify-between text-ink"
      style={{ paddingInline: 'var(--m)', paddingBlock: '20px' }}
    >
      <Link to="/" className="site-link text-lg font-semibold" aria-label="GS, Gustavo Sobrado, inicio">
        GS
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-5 md:gap-8">
        <Link to="/#proyectos" className="site-link hidden md:inline">
          Proyectos
        </Link>
        <Link to="/#trayectoria" className="site-link hidden md:inline">
          Trayectoria
        </Link>
        <Link to="/blog" className="site-link">
          Blog
        </Link>
        <a href="mailto:gustavintavo1202@gmail.com" className="btn">
          Escríbeme
        </a>
      </nav>
    </header>
  )
}
