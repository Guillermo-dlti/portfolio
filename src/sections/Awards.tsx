import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { awards } from '../content/awards'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { prefersReducedMotion } from '../lib/gsap'
import styles from './Awards.module.css'
import { CertificateViewer } from './CertificateViewer'

/** How far the hall slides to show that it goes on */
const HINT = 110

/** A hall of display cases that goes on sideways. A chosen piece leaves its case to be seen up close. */
export function Awards() {
  const t = site.awards
  const hall = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  // The cases in view, and whether the hall goes on at each side
  const [inView, setInView] = useState<number[]>([0])
  const [ends, setEnds] = useState({ start: true, end: false })

  // Case the hall is gliding to, so quick presses keep counting from it and not from midway
  const heading = useRef<number | null>(null)
  const settle = useRef(0)
  const moved = useRef(false)

  /** Where the hall rests with each case centered; the first and last stop at the edges. */
  const rests = (el: HTMLElement) => {
    const max = el.scrollWidth - el.clientWidth
    return ([...el.children] as HTMLElement[]).map((b) =>
      Math.min(max, Math.max(0, b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2)),
    )
  }

  // One case at a time, gliding to center it as the prototype does. With reduced motion it jumps.
  const goTo = (i: number, instant = false) => {
    const el = hall.current
    if (!el) return
    moved.current = true
    const calm = instant || prefersReducedMotion()
    const target = Math.min(awards.length - 1, Math.max(0, i))
    heading.current = calm ? null : target
    // Where scrollend is missing, the glide is over well within this time
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => (heading.current = null), 900)
    el.scrollTo({ left: rests(el)[target], behavior: calm ? 'instant' : 'smooth' })
  }

  const step = (dir: number) => {
    const el = hall.current
    if (!el) return
    const rest = rests(el)
    if (heading.current !== null) return goTo(heading.current + dir)
    const current = rest.reduce(
      (best, r, i) => (Math.abs(r - el.scrollLeft) < Math.abs(rest[best] - el.scrollLeft) ? i : best),
      0,
    )
    // Several cases can rest at the same edge: skip to the first one that moves the hall
    let next = current + dir
    while (rest[next] !== undefined && Math.abs(rest[next] - el.scrollLeft) < 2) next += dir
    goTo(next)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
    else return
    e.preventDefault()
  }

  useEffect(() => {
    const el = hall.current!
    const seen = new Set<number>()
    const cases = [...el.children]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = cases.indexOf(e.target)
          if (e.isIntersecting) seen.add(i)
          else seen.delete(i)
        }
        if (seen.size) setInView([...seen].sort((a, b) => a - b))
      },
      { root: el, threshold: 0.6 },
    )
    cases.forEach((c) => observer.observe(c))

    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth
      setEnds((was) => {
        const now = { start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 }
        return was.start === now.start && was.end === now.end ? was : now
      })
    }
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // The first time it is seen, the hall slides a little and comes back
  useEffect(() => {
    if (prefersReducedMotion()) return
    const el = hall.current!
    let id = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(id)
        if (!entry.isIntersecting) return
        id = window.setTimeout(() => {
          observer.disconnect()
          if (moved.current || el.scrollLeft > 4) return
          for (const c of el.children)
            c.animate(
              [
                { transform: 'none', easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
                { transform: `translateX(${-HINT}px)`, offset: 0.45, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
                { transform: 'none' },
              ],
              { duration: 1500 },
            )
        }, 700)
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      window.clearTimeout(id)
    }
  }, [])

  const origin = useCallback(
    () => (open === null ? null : (hall.current?.children[open]?.querySelector<HTMLElement>('[data-piece]') ?? null)),
    [open],
  )

  const first = inView[0] + 1
  const last = inView[inView.length - 1] + 1

  return (
    <section id="awards" className={styles.awards}>
      <div className={`${styles.top} pad`}>
        <div>
          <h2>{t.heading}</h2>
          <p className={styles.withMouse}>{t.intro}</p>
          <p className={styles.byTouch}>{t.introTouch}</p>
        </div>
        <div className={styles.place}>
          <span>
            {t.inView
              .replace('{cases}', first === last ? String(first) : `${first}–${last}`)
              .replace('{total}', String(awards.length))}
          </span>
          {/* One mark for each case, lit while it is in view */}
          <div className={styles.marks} aria-hidden="true">
            {awards.map((a, i) => (
              <i key={a.id} data-on={inView.includes(i) || undefined} />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.walk} data-start={ends.start || undefined} data-end={ends.end || undefined}>
        <div
          ref={hall}
          className={styles.hall}
          tabIndex={0}
          role="group"
          aria-label={t.hallLabel}
          onKeyDown={onKeyDown}
          onPointerDown={() => (moved.current = true)}
          onScrollEnd={() => (heading.current = null)}
        >
          {awards.map((a, i) => (
            <button
              key={a.name}
              type="button"
              className={styles.bay}
              style={{ backgroundImage: `url(${scenes.hall.src})` }}
              data-taken={open === i || undefined}
              onClick={() => setOpen(i)}
            >
              <span className={styles.inside}>
                {a.image ? (
                  <img
                    data-piece
                    src={a.image.src}
                    alt={a.image.alt}
                    width={a.image.width}
                    height={a.image.height}
                    loading="lazy"
                  />
                ) : (
                  <span data-piece className={styles.mount}>
                    <b>{a.name}</b>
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
        <button
          type="button"
          className={`${styles.arrow} ${styles.previous}`}
          aria-label={t.previous}
          aria-disabled={ends.start}
          onClick={() => step(-1)}
        >
          ‹
        </button>
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label={t.next}
          aria-disabled={ends.end}
          onClick={() => step(1)}
        >
          ›
        </button>
      </div>

      <CertificateViewer
        award={open === null ? null : awards[open]}
        origin={origin}
        before={open !== null && open > 0}
        after={open !== null && open < awards.length - 1}
        onStep={(dir) => {
          // The hall follows behind, so the piece goes back to a case in view
          if (open === null) return
          goTo(open + dir, true)
          setOpen(open + dir)
        }}
        onClose={() => setOpen(null)}
      />
    </section>
  )
}
