import { Header } from '../components/Header'
import { PageTitle } from '../components/PageTitle'
import { useHashScroll } from '../hooks/useHashScroll'
import { About } from '../sections/About'
import { Awards } from '../sections/Awards'
import { BigScreen } from '../sections/BigScreen'
import { Experience } from '../sections/Experience'
import { Home } from '../sections/Home'
import { MirrorEntrance } from '../sections/MirrorEntrance'
import { Stands } from '../sections/Stands'

// The six sections, in prototype order. There is no footer: About ends the page.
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
        <Awards />
        <Stands />
        <About />
      </main>
    </>
  )
}
