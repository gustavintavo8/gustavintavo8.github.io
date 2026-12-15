import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import SiteHeader from './components/SiteHeader'
import PageTransition from './components/PageTransition'
import SmoothScroll from './motion/SmoothScroll'
import { TokenProvider } from './lib/TokenProvider'

const BlogIndex = lazy(() => import('./pages/BlogIndex'))
const BlogPost = lazy(() => import('./pages/BlogPost'))

function Shell() {
  const { pathname } = useLocation()
  return (
    <>
      <SiteHeader variant={pathname === '/' ? 'hero' : 'page'} />
      <PageTransition>
        {(location) => (
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/blog" element={<BlogIndex />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
            </Routes>
          </Suspense>
        )}
      </PageTransition>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <TokenProvider>
        <SmoothScroll>
          <Shell />
        </SmoothScroll>
      </TokenProvider>
    </BrowserRouter>
  )
}

export default App
