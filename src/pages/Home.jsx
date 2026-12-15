import AboutSection from '../sections/AboutSection'
import NowSection from '../sections/NowSection'
import TrayectoriaSection from '../sections/TrayectoriaSection'
import StackSection from '../sections/StackSection'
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
      <AboutSection />
      <NowSection />
      <TrayectoriaSection />
      <StackSection />
    </>
  )
}
