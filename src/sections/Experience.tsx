import { useRef } from 'react'
import { experience } from '../content/experience'
import { scenes } from '../content/scenes'
import { dissolve } from '../lib/dissolve'
import { createFlight } from '../lib/flight'
import { gsap, MOTION, useGSAP } from '../lib/gsap'
import styles from './Experience.module.css'

/** Slower while there is most to read, so the way out of the tunnel comes with the last case */
const pace = (p: number) => 0.55 * p + 0.45 * p ** 5

/** AUMOVIO first, in cases that scroll past while the tunnel walks toward the field. */
export function Experience() {
  const { role, summary, stat, cases, also } = experience
  const section = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  // The camera walks as the page scrolls: down the tunnel behind the cases, then out to the field, where the
  // flight to the mirror takes over from the same spot.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const cv = canvas.current!
        const walk = createFlight(cv, scenes.walk, {
          onReady: () => {
            if (walk.hasFrame()) cv.classList.add(styles.ready)
          },
        })
        const state = { p: 0 }
        gsap.to(state, {
          p: 1,
          ease: pace,
          scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom 12%', scrub: 0.5 },
          onUpdate: () => walk.paint(state.p),
        })
        dissolve(view.current!, section.current!)
        // The shade under the text goes as the last of it leaves, to match the flight's light
        gsap.fromTo(
          view.current,
          { '--shade': 1 },
          {
            '--shade': 0,
            ease: 'none',
            scrollTrigger: { trigger: section.current, start: 'bottom bottom', end: 'bottom 14%', scrub: true },
          },
        )

        // This is the first scene of the page that moves, so its frames load as soon as the page has
        const timer = { id: 0 }
        const soon = () => (timer.id = window.setTimeout(walk.start, 300))
        if (document.readyState === 'complete') soon()
        else window.addEventListener('load', soon, { once: true })
        const sized = new ResizeObserver(walk.resize)
        sized.observe(cv)

        return () => {
          walk.stop()
          sized.disconnect()
          window.removeEventListener('load', soon)
          window.clearTimeout(timer.id)
          cv.classList.remove(styles.ready)
        }
      })
    },
    { scope: section },
  )

  return (
    <section ref={section} id="experience" className={styles.experience}>
      <div ref={view} className={styles.view}>
        <div className={styles.tunnel} aria-hidden="true">
          {/* While the frames load, and with reduced motion, the start of the tunnel */}
          <img src={scenes.tunnel.src} alt="" width={scenes.tunnel.width} height={scenes.tunnel.height} />
          <canvas ref={canvas} />
        </div>
      </div>
      <div className={`${styles.walk} pad`}>
        <div className={styles.lead}>
          <div>
            <h2>{role}</h2>
            <p>{summary}</p>
          </div>
          <div>
            <div className={styles.num}>{stat.value}</div>
            <p>{stat.label}</p>
          </div>
        </div>

        {cases.map((c, i) => (
          <article key={c.title} className={`${styles.case} ${i % 2 ? styles.right : ''}`}>
            <h3>{c.title}</h3>
            {c.flow && (
              <ol className={styles.flow}>
                {c.flow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
            <dl>
              {c.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}

        <div className={styles.also}>
          {also.map((a) => (
            <div key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
