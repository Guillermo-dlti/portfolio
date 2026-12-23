import { useRef } from 'react'
import { experience } from '../content/experience'
import { scenes } from '../content/scenes'
import { dissolve } from '../lib/dissolve'
import { gsap, MOTION, useGSAP } from '../lib/gsap'
import styles from './Experience.module.css'

/** AUMOVIO first, in cases that scroll past while the tunnel walks toward the field. */
export function Experience() {
  const { role, summary, stat, cases, also } = experience
  const section = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)

  // The walk, tied to scroll as in the prototype: the near tunnel grows and fades,
  // then the far one, closer to the field, keeps growing until the section ends.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const walk = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
        dissolve(view.current!, section.current!)
        walk
          .to(`.${styles.near}`, { scale: 1.75, duration: 0.55 }, 0)
          .to(`.${styles.near}`, { opacity: 0, duration: 0.16, ease: 'sine.inOut' }, 0.4)
          .to(`.${styles.far}`, { scale: 1.9, duration: 0.62 }, 0.38)
      })
    },
    { scope: section },
  )

  return (
    <section ref={section} id="experience" className={styles.experience}>
      <div ref={view} className={styles.view}>
        <div className={styles.tunnel} aria-hidden="true">
          <img
            className={styles.far}
            src={scenes.tunnelFar.src}
            alt=""
            width={scenes.tunnelFar.width}
            height={scenes.tunnelFar.height}
            decoding="async"
          />
          <img
            className={styles.near}
            src={scenes.tunnel.src}
            alt=""
            width={scenes.tunnel.width}
            height={scenes.tunnel.height}
          />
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
