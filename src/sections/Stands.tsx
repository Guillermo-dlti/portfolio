import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { github } from '../content/github'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import { prefersReducedMotion } from '../lib/gsap'
import { seatBlocks, seatLevel, STANDS_H, STANDS_W } from '../lib/seats'
import styles from './Stands.module.css'

// The seat image is 16:9, so horizontal distances count 1.78 times as much as vertical ones.
const ASPECT = 16 / 9
// Further than this from every seat block, nothing is shown.
const REACH = 0.0006
// A touch that moves more than this is a scroll, not a tap.
const TAP_SLOP = 8
// Space kept between the tooltip and the edge of what is visible.
const EDGE = 8

const [y, m, d] = github.start.split('-').map(Number)
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
// Days so far. Seats after the last one belong to days still to come and show nothing.
const lastDay = github.counts.length - 1

// Lit seats, drawn once: the brightest also glow, as in the rendered stands.
const lit = github.counts
  .map((count, i) => ({ i, level: seatLevel(count) }))
  .filter((s) => s.level > 0)

/** Index of the day whose seat block is nearest to a point in the image, or -1. */
function nearestDay(x: number, yUp: number) {
  let best = -1
  let bestDist = Infinity
  scenes.days.forEach(([u, v], i) => {
    const dist = ((u - x) * ASPECT) ** 2 + (v - yUp) ** 2
    if (dist < bestDist) {
      bestDist = dist
      best = i
    }
  })
  return bestDist > REACH || best > lastDay ? -1 : best
}

function tooltip(day: number) {
  const count = github.counts[day] ?? 0
  const date = dateFormat.format(new Date(y, m - 1, d + day))
  const t = site.github.tooltip
  const template = count === 0 ? t.none : count === 1 ? t.one : t.many
  return template.replace('{count}', String(count)).replace('{date}', date)
}

/** Name with break opportunities after - and _, so long repository names wrap. */
function breakable(name: string) {
  return name.split(/(?<=[-_])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}

/** Description of a repository: its text and language, whichever it has. */
const about = (r: { description: string; language: string }) =>
  [r.description, r.language].filter(Boolean).join('. ')

/**
 * A year of commits as lit seats. Hover with a mouse, tap on a touch screen,
 * or focus the stands and walk the days with the arrow keys.
 */
export function Stands() {
  const t = site.github
  const seats = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number } | null>(null)
  const [day, setDay] = useState(-1)
  // Set when the day was chosen with the keyboard, so the stands scroll to keep it in view
  const byKey = useRef(false)

  const dayAt = (e: PointerEvent) => {
    const box = seats.current!.getBoundingClientRect()
    return nearestDay((e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') setDay(dayAt(e))
  }
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') setDay(-1)
  }
  const onPointerDown = (e: PointerEvent) => {
    press.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: PointerEvent) => {
    const start = press.current
    press.current = null
    if (e.pointerType === 'mouse' || !start) return
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) return
    setDay(dayAt(e))
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const from = day < 0 ? lastDay : day
    const to =
      e.key === 'ArrowRight' ? from + 1
      : e.key === 'ArrowLeft' ? from - 1
      : e.key === 'PageDown' ? from + scenes.weekDays
      : e.key === 'PageUp' ? from - scenes.weekDays
      : e.key === 'Home' ? 0
      : e.key === 'End' ? lastDay
      : null
    if (to === null) return
    e.preventDefault()
    byKey.current = true
    setDay(Math.min(Math.max(to, 0), lastDay))
  }

  // Focus from the keyboard starts on today. A click or tap focuses too, and then picks its own day.
  const onFocus = () => {
    if (day < 0 && !press.current) {
      byKey.current = true
      setDay(lastDay)
    }
  }

  // On touch screens the tooltip stays until another seat or anything outside the stands is tapped.
  useEffect(() => {
    if (day < 0) return
    const away = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'mouse' && !seats.current?.contains(e.target as Node)) setDay(-1)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [day])

  // Keep the tooltip inside the visible part of the stands, which are wider than a phone.
  useLayoutEffect(() => {
    const el = tip.current
    const box = scroller.current
    if (day < 0 || !el || !box) return
    // On phones the stands are wider than the screen: bring a day chosen by keyboard into view.
    if (byKey.current) {
      byKey.current = false
      const dot = el.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      const middle = dot.left + dot.width / 2
      if (middle < b.left + EDGE * 6 || middle > b.right - EDGE * 6) {
        box.scrollTo({
          left: box.scrollLeft + middle - (b.left + b.width / 2),
          behavior: prefersReducedMotion() ? 'instant' : 'smooth',
        })
      }
    }
    const place = () => {
      el.style.setProperty('--shift', '0px')
      const r = el.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      const left = Math.max(b.left, 0) + EDGE
      const right = Math.min(b.right, document.documentElement.clientWidth) - EDGE
      const shift = r.left < left ? left - r.left : r.right > right ? right - r.right : 0
      el.style.setProperty('--shift', `${shift}px`)
    }
    place()
    box.addEventListener('scroll', place, { passive: true })
    return () => box.removeEventListener('scroll', place)
  }, [day])

  const spot =
    day >= 0
      ? { left: `${scenes.days[day][0] * 100}%`, top: `${(1 - scenes.days[day][1]) * 100}%` }
      : undefined

  return (
    <section id="github" className={styles.github}>
      <div className={`${styles.intro} pad`}>
        <h2>{t.heading}</h2>
        <p>{t.intro}</p>
      </div>
      <div ref={scroller} className={styles.scroller}>
        <div
          ref={seats}
          className={styles.seats}
          tabIndex={0}
          role="group"
          aria-label={t.daysLabel}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={() => setDay(-1)}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (press.current = null)}
        >
          <img
            src={scenes.stands.src}
            alt={t.standsAlt}
            width={scenes.stands.width}
            height={scenes.stands.height}
            loading="lazy"
          />
          <svg
            className={styles.lit}
            viewBox={`0 0 ${STANDS_W} ${STANDS_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="seat-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>
            <g className={styles.glow} filter="url(#seat-glow)">
              {lit
                .filter((s) => s.level >= 3)
                .map((s) => (
                  <polygon key={s.i} className={styles[`l${s.level}`]} points={seatBlocks[s.i]} />
                ))}
            </g>
            {lit.map((s) => (
              <polygon key={s.i} className={styles[`l${s.level}`]} points={seatBlocks[s.i]} />
            ))}
          </svg>
          {spot && (
            <>
              <i className={styles.dot} style={spot} />
              <div ref={tip} className={styles.tip} style={spot} role="status" aria-live="polite">
                {tooltip(day)}
              </div>
            </>
          )}
        </div>
      </div>
      <ul className={`${styles.repos} pad`}>
        {github.repos.map((r) => (
          <li key={r.name}>
            <a href={`${github.profile}/${r.name}`} target="_blank" rel="noopener">
              <b>{breakable(r.name)}</b>
            </a>
            <span>
              {about(r)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
