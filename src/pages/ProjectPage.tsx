import { Link, useParams } from 'react-router'
import { Media } from '../components/Media'
import { PageTitle } from '../components/PageTitle'
import { shown } from '../lib/material'
import { projects } from '../content/projects'
import { site } from '../content/site'
import { NotFoundPage } from './NotFoundPage'
import styles from './ProjectPage.module.css'

/** One project at /projects/<id>, with the same parts for every project. */
export function ProjectPage() {
  const { id } = useParams()
  const index = projects.findIndex((p) => p.id === id)
  if (index < 0) return <NotFoundPage />

  const p = projects[index]
  const next = projects[(index + 1) % projects.length]
  const t = site.projectPage
  // Media whose file is still missing leaves no space behind: the page reads as text alone.
  const hasMain = shown(p.main) !== undefined
  const gallery = p.gallery.filter((g) => shown(g) !== undefined)

  return (
    <>
      <PageTitle title={p.name} />
      <nav className={`${styles.bar} pad`} aria-label={t.navLabel}>
        {/* On phones the labels shorten. aria-label keeps the full text for screen readers. */}
        <Link className="btn line" to={`/?project=${p.id}#screen`} aria-label={t.back}>
          <span className={styles.long}>{t.back}</span>
          <span className={styles.short}>{t.backShort}</span>
        </Link>
        <Link className="btn line" to={`/projects/${next.id}`} aria-label={`${t.next} ${next.name}`}>
          <span className={styles.long}>
            {t.next} {next.name}
          </span>
          <span className={styles.short}>{t.nextShort}</span>
        </Link>
      </nav>

      <main id="content" className={`${styles.body} pad`}>
        <div className={hasMain ? styles.head : `${styles.head} ${styles.ruled}`}>
          <h1>{p.name}</h1>
          <p>{p.what}</p>
        </div>
        {hasMain && (
          <div className={styles.media}>
            <Media media={p.main} eager />
          </div>
        )}

        <p className={styles.result}>{p.result}</p>

        <div className={styles.two}>
          <div>
            <h2>{t.mine}</h2>
            <p>{p.mine}</p>
            <h2 className={styles.gap}>{t.tech}</h2>
            <p>{p.tech.join(', ')}</p>
            {p.code && (
              <div className={`row ${styles.code}`}>
                <a className="btn" href={p.code} target="_blank" rel="noopener">
                  {site.projects.viewCode}
                </a>
              </div>
            )}
          </div>
          <div>
            <h2>{t.how}</h2>
            <ol className={styles.steps}>
              {p.how.map((step) => (
                <li key={step}>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {gallery.length > 0 && (
          <div className={styles.gallery}>
            {gallery.map((g, i) => (
              <figure key={i}>
                <div className={styles.media}>
                  <Media media={g} />
                </div>
                {g.caption && <figcaption>{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
