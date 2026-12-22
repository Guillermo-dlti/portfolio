import { useRef, useState, type KeyboardEvent } from 'react'
import { awards } from '../content/awards'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { prefersReducedMotion } from '../lib/gsap'
import styles from './Awards.module.css'
import { CertificateViewer } from './CertificateViewer'

/** A hall of display cases. Each case opens its certificate in the viewer. */
export function Awards() {
  const t = site.awards
  const hall = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  // Case the hall is gliding to, so quick presses keep counting from it and not from midway
  const heading = useRef<number | null>(null)
  const settle = useRef(0)

  // One case at a time, gliding to center it as the prototype does. With reduced motion it jumps.
  const step = (dir: number) => {
    const el = hall.current
    if (!el) return
    const bays = [...el.children] as HTMLElement[]
    // Where the hall rests with each case centered; the first and last stop at the edges.
    const max = el.scrollWidth - el.clientWidth
    const rest = bays.map((b) => Math.min(max, Math.max(0, b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2)))
    const current =
      heading.current ??
      rest.reduce((best, r, i) => (Math.abs(r - el.scrollLeft) < Math.abs(rest[best] - el.scrollLeft) ? i : best), 0)
    const target = Math.min(bays.length - 1, Math.max(0, current + dir))
    const calm = prefersReducedMotion()
    heading.current = calm ? null : target
    // Where scrollend is missing, the glide is over well within this time
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => (heading.current = null), 900)
    el.scrollTo({ left: rest[target], behavior: calm ? 'instant' : 'smooth' })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
    else return
    e.preventDefault()
  }

  return (
    <section id="awards" className={styles.awards}>
      <div className={`${styles.top} pad`}>
        <div>
          <h2>{t.heading}</h2>
          <p>{t.intro}</p>
        </div>
        <div className={`row ${styles.nav}`}>
          <button type="button" className="btn line" aria-label={t.previous} onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="btn line" aria-label={t.next} onClick={() => step(1)}>
            ›
          </button>
        </div>
      </div>

      <div
        ref={hall}
        className={styles.hall}
        tabIndex={0}
        role="group"
        aria-label={t.hallLabel}
        onKeyDown={onKeyDown}
        onScrollEnd={() => (heading.current = null)}
      >
        {awards.map((a, i) => (
          <button
            key={a.name}
            type="button"
            className={styles.bay}
            style={{ backgroundImage: `url(${scenes.hall.src})` }}
            onClick={() => setOpen(i)}
          >
            <span className={styles.inside}>
              {a.image ? (
                <img
                  src={a.image.src}
                  alt={a.image.alt}
                  width={a.image.width}
                  height={a.image.height}
                  loading="lazy"
                />
              ) : (
                <span className={styles.mount}>
                  <b>{a.name}</b>
                  {t.toAdd}
                </span>
              )}
            </span>
            <span className={styles.plaque}>
              <b>{a.name}</b>
              <span>{a.by}</span>
            </span>
          </button>
        ))}
      </div>

      <CertificateViewer award={open === null ? null : awards[open]} onClose={() => setOpen(null)} />
    </section>
  )
}
