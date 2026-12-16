import { Helmet } from 'react-helmet-async'

export default function SEO({ title, description, url }) {
  const fullTitle = title
    ? `${title} — Gustavo Sobrado`
    : 'Gustavo Sobrado — Backend Developer .NET · Identidad digital'
  const desc = description || 'Portfolio de Gustavo Sobrado Aller, desarrollador backend .NET en Kirey: identidad digital (OAuth 2.0 / OpenID Connect) y Azure. Proyectos con IA: LegalDev y PachagasApp.'
  const image = 'https://gustavintavo8.github.io/og.png'
  const pageUrl = url || 'https://gustavintavo8.github.io/'

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Portada del portfolio de Gustavo Sobrado" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
    </Helmet>
  )
}
