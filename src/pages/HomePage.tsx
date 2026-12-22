import { Header } from '../components/Header'
import { PageTitle } from '../components/PageTitle'
import { site } from '../content/site'
import { useHashScroll } from '../hooks/useHashScroll'

// Step 2 skeleton: each section is an empty anchor. Step 3 fills them in prototype order.
export function HomePage() {
  useHashScroll()
  const label = (id: string) => site.nav.find((n) => n.id === id)?.label

  return (
    <>
      <PageTitle />
      <Header />
      <main id="content" tabIndex={-1}>
        <section id="home" className="pad" style={{ minHeight: '100svh', paddingTop: 120 }}>
          <h1>
            {site.nameLines.map((line, i) => (
              <span key={line}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </h1>
        </section>
        <section id="experience" className="pad" style={{ minHeight: '100svh' }}>
          <h2>{label('experience')}</h2>
        </section>
        <div id="projects">
          <section id="entrance" className="pad" style={{ minHeight: '100svh' }}>
            <h2>{label('projects')}</h2>
          </section>
          <section id="screen" className="pad" style={{ minHeight: '100svh' }} />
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
