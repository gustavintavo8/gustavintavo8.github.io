import { useParams, Link, Navigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getPostBySlug } from '../lib/posts'
import { formatDate } from '../lib/formatDate'
import SEO from '../components/SEO'
import './article.css'

export default function BlogPost() {
  const { slug } = useParams()
  const post = getPostBySlug(slug)

  if (!post) return <Navigate to="/blog" replace />

  return (
    <>
      <SEO
        title={post.title}
        description={post.summary}
        url={`https://gustavintavo8.github.io/blog/${slug}`}
      />

      <main className="article">
        <Link to="/blog" className="article__back site-link">
          Volver al blog
        </Link>

        <header className="article__head">
          <h1 className="article__title">{post.title}</h1>
          <p className="article__meta">
            <span>{formatDate(post.date)}</span>
            <span>{post.readingTime} min de lectura</span>
          </p>
        </header>

        <div className="article__body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      </main>
    </>
  )
}
