import { Header } from '../components/Header'
import { PageTitle } from '../components/PageTitle'
import { site } from '../content/site'
import { useHashScroll } from '../hooks/useHashScroll'
import { BigScreen } from '../sections/BigScreen'
import { Experience } from '../sections/Experience'
import { Home } from '../sections/Home'
import { MirrorEntrance } from '../sections/MirrorEntrance'

// Sections in prototype order. Awards, GitHub and About are still empty anchors.
export function HomePage() {
  useHashScroll()
  const label = (id: string) => site.nav.find((n) => n.id === id)?.label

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
        <section id="awards" className="pad" style={{ minHeight: '100svh' }}>
          <h2>{label('awards')}</h2>
        </section>
        <section id="github" className="pad" style={{ minHeight: '100svh' }}>
          <h2>{label('github')}</h2>
        </section>
        <section id="about" className="pad" style={{ minHeight: '100svh' }}>
          <h2>{label('about')}</h2>
        </section>
      </main>
    </>
  )
}
