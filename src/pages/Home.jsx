import About from '../sections/About'
import Stack from '../sections/Stack'
import SEO from '../components/SEO'
import Hero from '../sections/Hero'
import TokenSection from '../sections/TokenSection'
import Projects from '../sections/Projects'
import Stats from '../sections/Stats'
import Journey from '../sections/Journey'
import BlogTeaser from '../sections/BlogTeaser'
import Contact from '../sections/Contact'

export default function Home() {
  return (
    <>
      <SEO />
      <main>
        <Hero />
        <TokenSection />
        <Projects />
        <Stats />
        <About />
        <Stack />
        <Journey />
        <BlogTeaser />
        <Contact />
      </main>
    </>
  )
}
