import About from '../sections/About'
import NowSection from '../sections/NowSection'
import TrayectoriaSection from '../sections/TrayectoriaSection'
import Stack from '../sections/Stack'
import SEO from '../components/SEO'
import Hero from '../sections/Hero'
import TokenSection from '../sections/TokenSection'
import Projects from '../sections/Projects'
import Stats from '../sections/Stats'

export default function Home() {
  return (
    <>
      <SEO />
      <Hero />
      <TokenSection />
      <Projects />
      <Stats />
      <About />
      <Stack />
      <NowSection />
      <TrayectoriaSection />
    </>
  )
}
