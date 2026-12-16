import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { formatDate } from '../lib/formatDate.js'
import './blog.css'

const MEDIA = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

export default function BlogTeaser() {
  const rootRef = useRef(null)
  const [posts, setPosts] = useState(null)

  // posts.js arrastra el markdown y js-yaml: se carga aparte para no engordar el chunk principal.
  useEffect(() => {
    let alive = true
    import('../lib/posts')
      .then((m) => {
        if (alive) setPosts(m.loadPosts())
      })
      .catch(() => {
        if (alive) setPosts([])
      })
    return () => {
      alive = false
    }
  }, [])

  useGSAP(
    () => {
      if (!posts?.length) return undefined
      const root = rootRef.current
      const rows = gsap.utils.toArray('.post-row', root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA, (ctx) => {
        const { reduce } = ctx.conditions
        gsap.set(rows, reduce ? { opacity: 0 } : { opacity: 0, y: 20 })
        const st = ScrollTrigger.create({
          trigger: root.querySelector('.blog-teaser__list'),
          start: 'top 85%',
          end: 'max',
          once: true,
          onEnter: () =>
            gsap.to(rows, {
              opacity: 1,
              y: 0,
              duration: reduce ? 0.2 : 0.7,
              ease: 'out',
              stagger: reduce ? 0 : 0.06,
              clearProps: 'opacity,transform',
            }),
        })
        return () => {
          st.kill()
          gsap.set(rows, { clearProps: 'opacity,transform' })
        }
      })
      return () => mm.revert()
    },
    { scope: rootRef, dependencies: [posts] },
  )

  return (
    <section ref={rootRef} id="blog" className="blog-teaser" aria-labelledby="blog-title">
      <h2 id="blog-title" className="blog-teaser__title">
        Blog
      </h2>

      <ul className={`post-list blog-teaser__list${posts === null ? ' blog-teaser__list--loading' : ''}`}>
        {(posts ?? []).map((post) => (
          <li key={post.slug} className="post-row post-row--teaser">
            <Link to={`/blog/${post.slug}`} className="post-row__link">
              <span className="post-row__name">{post.title}</span>
              <span className="post-row__date">{formatDate(post.date)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="blog-teaser__all">
        <Link to="/blog" className="site-link">
          Todos los artículos
        </Link>
      </p>
    </section>
  )
}
