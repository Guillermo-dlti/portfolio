import { useRef } from 'react'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { gsap, MOTION, useGSAP } from '../lib/gsap'
import styles from './Home.module.css'

export function Home() {
  const section = useRef<HTMLElement>(null)

  // The camera leans in as the visitor leaves for the tunnel
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap.to(`.${styles.bg}`, {
          scale: 1.12,
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: section },
  )

  return (
    <section ref={section} id="home" className={`${styles.home} pad`}>
      <div className={styles.view}>
        <div className={styles.scene}>
          <img
            className={styles.bg}
            src={scenes.home.src}
            alt=""
            width={scenes.home.width}
            height={scenes.home.height}
            fetchPriority="high"
          />
        </div>
      </div>
      <h1>
        {site.nameLines.map((line, i) => (
          <span key={line}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </h1>
      <div className={styles.intro}>
        <p>{site.home.intro}</p>
        <div className="row">
          <a className="btn" href={site.home.primary.href}>
            {site.home.primary.label}
          </a>
          <a className="btn line" href={site.home.secondary.href}>
            {site.home.secondary.label}
          </a>
        </div>
      </div>
    </section>
  )
}
