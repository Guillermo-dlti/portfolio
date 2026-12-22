import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { findProject, projects } from '../content/projects'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import { shown } from '../lib/material'
import type { Image } from '../content/types'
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
  // The screen shows the project's image, or a video's still image. Without either, its name.
  const main = shown(project.main)
  const still: Image | undefined = main && (main.kind === 'video' ? { src: main.poster, alt: main.alt } : main)
  const pick = (id: string) => setState({ asked, id })

  const tv = useRef<HTMLAnchorElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  const onScreen = useRef<string | null>(null)

  useGSAP(
    () => {
      const calm = prefersReducedMotion()
      // Nothing to change on the first showing, nor when the effect runs again for the same project
      const first = onScreen.current === null || onScreen.current === project.id
      onScreen.current = project.id

      // On phones the picker scrolls sideways: keep the chosen project in view, also when coming back to it.
      const row = picker.current
      const chosen = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (row && chosen && row.scrollWidth > row.clientWidth) {
        const r = row.getBoundingClientRect()
        const b = chosen.getBoundingClientRect()
        const left = row.scrollLeft + b.left - r.left - (r.width - b.width) / 2
        row.scrollTo({ left, behavior: first || calm ? 'instant' : 'smooth' })
      }

      // A new project comes up on the screen out of the dark, once its image is ready.
      const screen = tv.current
      if (first || calm || !screen) return
      const content = [...screen.children]
      gsap.set(content, { opacity: 0 })
      const img = screen.querySelector('img')
      const ready = img ? img.decode().catch(() => {}) : Promise.resolve()
      ready.then(() => gsap.to(content, { opacity: 1, duration: 0.4, ease: 'power1.out', overwrite: true }))
    },
    { dependencies: [project.id] },
  )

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
          ref={tv}
          className={styles.tv}
          style={screenBox}
          to={`/projects/${project.id}`}
          aria-label={`${t.openPrefix} ${project.name}`}
        >
          {still ? (
            <>
              <img key={project.id} src={still.src} alt={still.alt} width={still.width} height={still.height} />
              <span className={styles.cap}>{project.name}</span>
            </>
          ) : (
            <span key={project.id} className={styles.card}>
              <b>{project.name}</b>
              <span>{project.tech.join(', ')}</span>
            </span>
          )}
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
        <div ref={picker} className={styles.pick} role="group" aria-label={t.pickerLabel}>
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
