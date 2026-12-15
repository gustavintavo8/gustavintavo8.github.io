import AboutSection from '../sections/AboutSection'
import NowSection from '../sections/NowSection'
import TrayectoriaSection from '../sections/TrayectoriaSection'
import StackSection from '../sections/StackSection'
import SEO from '../components/SEO'
import Hero from '../sections/Hero'
import TokenSection from '../sections/TokenSection'
import Projects from '../sections/Projects'

export default function Home() {
  return (
    <>
      <SEO />
      <Hero />
      <TokenSection />
      <Projects />
      <AboutSection />
      <NowSection />
      <TrayectoriaSection />
      <StackSection />
    </>
  )
}
