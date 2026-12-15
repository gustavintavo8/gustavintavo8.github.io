import AboutSection from '../sections/AboutSection'
import NowSection from '../sections/NowSection'
import TrayectoriaSection from '../sections/TrayectoriaSection'
import StackSection from '../sections/StackSection'
import ProjectsSection from '../sections/ProjectsSection'
import SEO from '../components/SEO'
import Hero from '../sections/Hero'
import TokenSection from '../sections/TokenSection'

export default function Home() {
  return (
    <>
      <SEO />
      <Hero />
      <TokenSection />
      <AboutSection />
      <NowSection />
      <TrayectoriaSection />
      <StackSection />
      <ProjectsSection />
    </>
  )
}
