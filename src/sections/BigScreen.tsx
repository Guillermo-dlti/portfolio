import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Media } from '../components/Media'
import { findProject, projects } from '../content/projects'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import styles from './BigScreen.module.css'

const pct = (n: number) => `${n * 100}%`
const [[x0, y0], [x1, y1]] = scenes.screenArea
// Measured from the bottom left corner of the image, so the vertical axis flips.
const screenBox = { left: pct(x0), top: pct(1 - y0), width: pct(x1 - x0), height: pct(y0 - y1) }

/** The stadium's big screen and the picker for every project. ?project=<id> chooses the first one shown. */
export function BigScreen() {
  const t = site.projects
  const [params] = useSearchParams()
  const asked = findProject(params.get('project'))?.id ?? t.defaultId

  // Follow ?project= when it changes (coming back from a project page), and keep local picks otherwise.
  const [state, setState] = useState({ asked, id: asked })
  if (state.asked !== asked) setState({ asked, id: asked })

  const project = findProject(state.id) ?? projects[0]
  const pick = (id: string) => setState({ asked, id })

  return (
    <section id="screen" className={styles.screen} aria-label={t.screenLabel}>
      <div className={styles.stage}>
        <img
          className={styles.stadium}
          src={scenes.screen.src}
          alt=""
          width={scenes.screen.width}
          height={scenes.screen.height}
        />
        <Link
          className={styles.tv}
          style={screenBox}
          to={`/projects/${project.id}`}
          aria-label={`${t.openPrefix} ${project.name}`}
        >
          <Media media={project.main} />
          {project.main.kind === 'image' && <span className={styles.cap}>{project.name}</span>}
        </Link>
      </div>

      <div className={`${styles.panel} pad`}>
        <div className={styles.now}>
          <p aria-live="polite">{project.line}</p>
          <div className="row">
            <Link className="btn" to={`/projects/${project.id}`}>
              {t.openProject}
            </Link>
            {project.code && (
              <a className="btn line" href={project.code}>
                {t.viewCode}
              </a>
            )}
          </div>
        </div>
        <div className={styles.pick} role="group" aria-label={t.pickerLabel}>
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === project.id}
              onClick={() => pick(p.id)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
