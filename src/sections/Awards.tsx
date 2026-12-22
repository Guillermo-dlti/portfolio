import { useRef, useState, type KeyboardEvent } from 'react'
import { awards } from '../content/awards'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import styles from './Awards.module.css'
import { CertificateViewer } from './CertificateViewer'

/** A hall of display cases. Each case opens its certificate in the viewer. */
export function Awards() {
  const t = site.awards
  const hall = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  // One case at a time. Phase 2 makes this glide.
  const step = (dir: number) => {
    const el = hall.current
    const first = el?.firstElementChild as HTMLElement | null
    if (el && first) el.scrollBy({ left: dir * first.offsetWidth, behavior: 'instant' })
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
