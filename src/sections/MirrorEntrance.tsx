import { useRef } from 'react'
import { Link } from 'react-router'
import { findProject } from '../content/projects'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { dissolve } from '../lib/dissolve'
import { createFlight } from '../lib/flight'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '../lib/gsap'
import styles from './MirrorEntrance.module.css'

// Share of the scroll the flight takes. The rest holds the finished mirror.
const FLIGHT = 0.84
// The text comes in over this part of the flight, once the mirror is taking shape.
const TEXT_IN = [0.66, 0.78]
// Scroll progress at which the text is fully in
const TEXT_SHOWN = TEXT_IN[1] * FLIGHT

/**
 * The flight over the field to the Smart Mirror, which assembles as the page scrolls.
 * With reduced motion it is the still of the finished mirror, with its text in view.
 */
export function MirrorEntrance() {
  const { featuredId, featuredText, openProject, allProjects } = site.projects
  const project = findProject(featuredId)
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = section.current
        const cv = canvas.current
        const words = text.current
        if (!el || !cv || !words) return

        const flight = createFlight(cv, scenes.flight, {
          end: scenes.mirror.src,
          closeIn: true,
          onReady: () => {
            if (flight.hasFrame()) cv.classList.add(styles.ready)
          },
        })
        const state = { p: 0 }
        // The walk ends on the very view the flight starts from, so this change does not show
        dissolve(view.current!, el, 'top 12%', 'top top')

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: el, start: 'top 6%', end: 'bottom bottom', scrub: 0.9 },
          onUpdate: () => {
            // Links that cannot be seen yet do not take clicks
            words.style.pointerEvents = Number(gsap.getProperty(words, 'opacity')) < 0.5 ? 'none' : ''
          },
        })
        tl.to(state, { p: 1, duration: FLIGHT, onUpdate: () => flight.paint(state.p) }, 0)
          .fromTo(
            [words, shade.current],
            { opacity: 0 },
            { opacity: 1, duration: (TEXT_IN[1] - TEXT_IN[0]) * FLIGHT },
            TEXT_IN[0] * FLIGHT,
          )
          .to({}, { duration: 1 - FLIGHT }, FLIGHT)
        trigger.current = tl.scrollTrigger ?? null

        // Frames load once the page has settled and those of the walk are on their way, or sooner if the visitor is already close.
        const near = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) flight.start()
          },
          { rootMargin: '200% 0px' },
        )
        near.observe(el)
        const idle = () => window.setTimeout(flight.start, 4000)
        let timer = 0
        if (document.readyState === 'complete') timer = idle()
        else window.addEventListener('load', () => (timer = idle()), { once: true })

        const sized = new ResizeObserver(flight.resize)
        sized.observe(cv)

        return () => {
          flight.stop()
          near.disconnect()
          sized.disconnect()
          window.clearTimeout(timer)
          cv.classList.remove(styles.ready)
          words.style.pointerEvents = ''
          trigger.current = null
        }
      })
    },
    { scope: section },
  )

  // A keyboard visitor who reaches the links before they are in view is taken to where they are.
  const onFocus = () => {
    const st = trigger.current
    if (!st || st.progress >= TEXT_SHOWN) return
    window.scrollTo({ top: st.start + (st.end - st.start) * TEXT_SHOWN, behavior: 'instant' })
  }

  if (!project) return null

  return (
    <section ref={section} id="entrance" className={styles.entrance}>
      <div ref={view} className={styles.view}>
        <div className={styles.pin}>
          {/* While the frames load, the first one stands in. With reduced motion, the finished mirror. */}
          <picture>
            <source media={MOTION} srcSet={scenes.flight.frames[0]} />
            <img
              className={styles.still}
              src={scenes.mirror.src}
              alt=""
              width={scenes.mirror.width}
              height={scenes.mirror.height}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
          <div ref={shade} className={styles.shade} />
        </div>
      </div>
      <div className={styles.words}>
        <div ref={text} className={`${styles.text} pad`} onFocus={onFocus}>
          <div>
            <h2>{project.name}</h2>
            <p>{featuredText}</p>
            <div className="row">
              <Link className="btn" to={`/projects/${project.id}`}>
                {openProject}
              </Link>
              <a className="btn line" href="#screen">
                {allProjects}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
