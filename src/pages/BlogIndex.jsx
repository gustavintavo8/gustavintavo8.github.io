import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../motion/gsap.js'
import { loadPosts } from '../lib/posts'
import { formatDate } from '../lib/formatDate'
import SEO from '../components/SEO'
import '../sections/blog.css'

// La ruta se monta bajo la cortina, que tarda esto en levantarse (PageTransition: UNCOVER
// y FADE). Las filas esperan a que se vean; en una carga directa no hay cortina y la espera
// apenas se nota.
const CURTAIN = { motion: 0.2, reduce: 0.075 }

export default function BlogIndex() {
  const posts = loadPosts()
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const rows = gsap.utils.toArray('.post-row', rootRef.current)
      if (!rows.length) return undefined
      const mm = gsap.matchMedia()
      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
        (ctx) => {
          const { reduce } = ctx.conditions
          gsap.from(rows, {
            opacity: 0,
            y: reduce ? 0 : 20,
            duration: reduce ? 0.2 : 0.7,
            delay: reduce ? CURTAIN.reduce : CURTAIN.motion,
            ease: 'out',
            stagger: reduce ? 0 : 0.06,
            clearProps: 'opacity,transform',
          })
        },
      )
      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <>
      <SEO title="Blog" description="Artículos sobre backend, IA y proyectos reales de software." />
      <main ref={rootRef} className="blog-page">
        <header className="blog-page__head">
          <h1 className="blog-page__title">Blog</h1>
          <p className="blog-page__intro">
            Post-mortems, decisiones técnicas y cosas que aprendí construyendo software.
          </p>
        </header>

        {posts.length === 0 ? (
          <p className="blog-page__empty">Próximamente...</p>
        ) : (
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.slug} className="post-row post-row--entry">
                <h2 className="post-row__name">
                  <Link to={`/blog/${post.slug}`} className="post-row__link">
                    {post.title}
                  </Link>
                </h2>
                <p className="post-row__summary">{post.summary}</p>
                <p className="post-row__meta">
                  <span>{formatDate(post.date)}</span>
                  <span>{post.readingTime} min de lectura</span>
                  {post.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
