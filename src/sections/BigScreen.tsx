import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { Link, useSearchParams } from 'react-router'
import { findProject, projects } from '../content/projects'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { dissolve } from '../lib/dissolve'
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '../lib/gsap'
import { shown } from '../lib/material'
import { Panels } from '../lib/panels'
import type { Image, Project } from '../content/types'
import styles from './BigScreen.module.css'

const pct = (n: number) => `${n * 100}%`
const [[x0, y0], [x1, y1]] = scenes.screenArea
// Measured from the bottom left corner of the image, so the vertical axis flips.
const screenBox = { left: pct(x0), top: pct(1 - y0), width: pct(x1 - x0), height: pct(y0 - y1) }
/** How far a finger moves sideways to change the project */
const SWIPE = 40

/** The project's image, or its video's still image, if there is one */
function stillOf(project: Project): Image | undefined {
  const main = shown(project.main)
  return main && (main.kind === 'video' ? { src: main.poster, alt: main.alt } : main)
}

/** A project as the screen shows it: its image and name, or its words on the lit dots */
function Face({ project, load }: { project: Project; load: boolean }) {
  const still = stillOf(project)
  if (!still)
    return (
      <span className={styles.card}>
        <b>{project.name}</b>
        <span className={styles.result}>{project.result}</span>
        <span className={styles.tech}>{project.tech.join(', ')}</span>
      </span>
    )
  return (
    <span className={styles.picture}>
      {load && <img src={still.src} alt={still.alt} width={still.width} height={still.height} draggable={false} />}
      <span className={styles.cap} data-shade>
        {project.name}
      </span>
    </span>
  )
}

/**
 * The stadium's big screen and the picker for every project. ?project=<id> chooses the first one shown.
 * Left alone, the screen goes through the projects on its own. It stops for good once one is chosen.
 */
export function BigScreen() {
  const t = site.projects
  const [params] = useSearchParams()
  const wanted = findProject(params.get('project'))?.id
  const asked = wanted ?? t.defaultId
  const [calm] = useState(prefersReducedMotion)

  // Follow ?project= when it changes (coming back from a project page), and keep local picks otherwise.
  const [state, setState] = useState<{ asked: string; id: string; dir: 1 | -1 }>({ asked, id: asked, dir: 1 })
  if (state.asked !== asked) setState({ asked, id: asked, dir: 1 })
  const project = findProject(state.id) ?? projects[0]

  // Someone who asked for a project is not taken away from it
  const [rotating, setRotating] = useState(!wanted && !calm)
  const [visible, setVisible] = useState(false)
  // The other images load once the screen has been seen, or used
  const [seen, setSeen] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)

  const show = (id: string, dir: 1 | -1 = 1) => setState({ asked, id, dir })
  const beside = (dir: number) => {
    const i = projects.indexOf(project)
    return projects[(i + dir + projects.length) % projects.length].id
  }
  const order = (id: string) => projects.findIndex((p) => p.id === id)
  const pick = (id: string, dir: 1 | -1 = order(id) < order(project.id) ? -1 : 1) => {
    setRotating(false)
    setSeen(true)
    show(id, dir)
  }

  const section = useRef<HTMLElement>(null)
  const tv = useRef<HTMLAnchorElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  const words = useRef<HTMLParagraphElement>(null)
  const panels = useRef<Panels | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) setSeen(true)
      },
      { threshold: 0.55 },
    )
    observer.observe(section.current!)
    return () => observer.disconnect()
  }, [])

  // The screen comes in over the mirror, and its lights go out on the way to the dark lockers.
  // On phones it is a plain block of the page.
  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION} and (min-width: 821px)`, () => {
      dissolve(view.current!, section.current!)
      gsap.fromTo(
        veil.current,
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'power1.in',
          scrollTrigger: { trigger: section.current, start: 'bottom 80%', end: 'bottom 5%', scrub: true },
        },
      )
    })
  })

  // The first project is there from the start. The one before stays on the screen until the next is ready.
  useLayoutEffect(() => {
    const slot = tv.current!.querySelector<HTMLElement>(`[data-project="${project.id}"]`)!
    if (!panels.current) {
      panels.current = new Panels(tv.current!)
      panels.current.cut(slot)
    } else if (calm) panels.current.cut(slot)
    else panels.current.change(slot, state.dir)
  }, [project.id, state.dir, calm])
  useEffect(
    () => () => {
      panels.current?.dispose()
      panels.current = null
    },
    [],
  )

  // On its own the screen knows what comes next, so that is ready before its turn
  const upcoming = beside(1)
  useEffect(() => {
    if (!visible || !rotating) return
    const timer = setTimeout(
      () => panels.current?.prepare(tv.current!.querySelector<HTMLElement>(`[data-project="${upcoming}"]`)!),
      1800,
    )
    return () => clearTimeout(timer)
  }, [visible, rotating, upcoming])

  useGSAP(
    () => {
      // On phones the picker scrolls sideways: keep the chosen project in view, also when coming back to it.
      const first = last.current === null || last.current === project.id
      last.current = project.id
      const row = picker.current
      const chosen = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (row && chosen && row.scrollWidth > row.clientWidth) {
        const r = row.getBoundingClientRect()
        const b = chosen.getBoundingClientRect()
        const left = row.scrollLeft + b.left - r.left - (r.width - b.width) / 2
        row.scrollTo({ left, behavior: first || calm ? 'instant' : 'smooth' })
      }
      // The words below come in with the new project
      if (!first && !calm)
        words.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, fill: 'backwards' })
    },
    { dependencies: [project.id] },
  )

  // A finger can also move the screen to the next or the previous project
  const from = useRef<number | null>(null)
  const swiped = useRef(false)
  const onPointerDown = (e: PointerEvent) => {
    swiped.current = false
    from.current = e.pointerType === 'touch' ? e.clientX : null
  }
  const onPointerUp = (e: PointerEvent) => {
    if (from.current === null) return
    const moved = e.clientX - from.current
    from.current = null
    if (Math.abs(moved) < SWIPE) return
    swiped.current = true
    pick(beside(moved < 0 ? 1 : -1), moved < 0 ? 1 : -1)
  }
  const onClick = (e: MouseEvent) => {
    if (swiped.current) e.preventDefault()
    swiped.current = false
  }

  const onFocus = (e: FocusEvent) => {
    const byKeyboard = e.target.matches(':focus-visible')
    setFocused(byKeyboard)
    // Its view is in place before the section arrives, so the browser would not bring it by itself
    const { top, height } = section.current!.getBoundingClientRect()
    if (byKeyboard && top > height * 0.1)
      // After the browser's own scroll to what has focus, which would undo it
      requestAnimationFrame(() => section.current?.scrollIntoView())
  }
  const waiting = !visible || pointed || focused

  return (
    <section
      ref={section}
      id="screen"
      className={styles.screen}
      aria-label={t.screenLabel}
      onFocus={onFocus}
      onBlur={() => setFocused(false)}
    >
      <div ref={view} className={styles.view}>
        <div className={styles.pin}>
          <div className={styles.stage}>
            <img
              className={styles.stadium}
              src={scenes.screen.src}
              alt=""
              width={scenes.screen.width}
              height={scenes.screen.height}
            />
            <div
              className={styles.frame}
              style={screenBox}
              onPointerEnter={(e) => setPointed(e.pointerType === 'mouse')}
              onPointerLeave={() => setPointed(false)}
            >
              <Link
                ref={tv}
                className={styles.tv}
                to={`/projects/${project.id}`}
                aria-label={`${t.openPrefix} ${project.name}`}
                draggable={false}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (from.current = null)}
                onClick={onClick}
              >
                {projects.map((p) => (
                  <span key={p.id} className={styles.slot} data-project={p.id}>
                    <Face project={p} load={seen || p.id === project.id} />
                  </span>
                ))}
              </Link>
              <button
                type="button"
                className={`${styles.arrow} ${styles.previous}`}
                aria-label={t.previous}
                onClick={() => pick(beside(-1), -1)}
              >
                ‹
              </button>
              <button
                type="button"
                className={`${styles.arrow} ${styles.next}`}
                aria-label={t.next}
                onClick={() => pick(beside(1), 1)}
              >
                ›
              </button>
              {!calm && (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-label={rotating ? t.pause : t.play}
                  onClick={() => setRotating(!rotating)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={rotating ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'} />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.panel} pad`}>
        <div className={styles.now}>
          <p ref={words} aria-live={rotating ? 'off' : 'polite'}>
            {project.line}
          </p>
          <div className="row">
            <Link className="btn" to={`/projects/${project.id}`}>
              {t.openProject}
            </Link>
            {project.code && (
              <a className="btn line" href={project.code} target="_blank" rel="noopener">
                {t.viewCode}
              </a>
            )}
          </div>
        </div>
        <div
          ref={picker}
          className={styles.pick}
          role="group"
          aria-label={t.pickerLabel}
          data-rotating={rotating || undefined}
          data-waiting={waiting || undefined}
          onPointerDown={(e) => e.pointerType === 'touch' && setRotating(false)}
        >
          {projects.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === project.id} onClick={() => pick(p.id)}>
              {/* Its time on the screen. The next project comes when it runs out. */}
              {rotating && p.id === project.id && (
                <span key={project.id} className={styles.time} onAnimationEnd={() => show(beside(1))} />
              )}
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div ref={veil} className={styles.veil} />
    </section>
  )
}
