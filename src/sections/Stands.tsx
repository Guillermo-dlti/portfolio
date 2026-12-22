import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { github } from '../content/github'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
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
  return bestDist > REACH ? -1 : best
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

/** A year of commits as lit seats. Hover with a mouse, or tap on a touch screen, to read a day. */
export function Stands() {
  const t = site.github
  const seats = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number } | null>(null)
  const [day, setDay] = useState(-1)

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
          {spot && (
            <>
              <i className={styles.dot} style={spot} />
              <div ref={tip} className={styles.tip} style={spot} role="status">
                {tooltip(day)}
              </div>
            </>
          )}
        </div>
      </div>
      <ul className={`${styles.repos} pad`}>
        {github.repos.map((r) => (
          <li key={r.name}>
            <a href={`${github.profile}/${r.name}`}>
              <b>{breakable(r.name)}</b>
            </a>
            <span>
              {r.description}. {r.language}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
