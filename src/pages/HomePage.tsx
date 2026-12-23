import { Header } from '../components/Header'
import { PageTitle } from '../components/PageTitle'
import { useHashScroll } from '../hooks/useHashScroll'
import { About } from '../sections/About'
import { Awards } from '../sections/Awards'
import { BigScreen } from '../sections/BigScreen'
import { Experience } from '../sections/Experience'
import { Home } from '../sections/Home'
import { MirrorEntrance } from '../sections/MirrorEntrance'
import { Skills } from '../sections/Skills'
import { Stands } from '../sections/Stands'

// The sections, in prototype order, with the skills added after the projects. There is no footer: About ends the page.
export function HomePage() {
  useHashScroll()

  return (
    <>
      <PageTitle />
      <Header />
      <main id="content" tabIndex={-1}>
        <Home />
        <Experience />
        <div id="projects">
          <MirrorEntrance />
          <BigScreen />
        </div>
        <Skills />
        <Awards />
        <Stands />
        <About />
      </main>
    </>
  )
}
