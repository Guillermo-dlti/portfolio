import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { projects } from '../content/projects'
import { site } from '../content/site'
import { skillIcons, type SkillIcon } from '../content/skillIcons'
import { lockers, skillGroups } from '../content/skills'
import type { Skill } from '../content/types'
import { prefersReducedMotion } from '../lib/gsap'
import { createTurn, FOCAL, type Turn } from '../lib/turn'
import styles from './Skills.module.css'

/** Edges of the three lockers, as shares of the scene */
const EDGES = [0.0943, 0.3648, 0.6352, 0.9057]
const center = (locker: number) => (EDGES[locker] + EDGES[locker + 1]) / 2
const TURN_MS = 2100
/** Once written, the board circles these on its own to show they can be picked. The last one stays. */
const EXAMPLES = ['RAG', 'C#', 'Python']
const EXAMPLE_MS = 3200
const PHONE = '(max-width: 760px)'
const isPhone = () => window.matchMedia(PHONE).matches

interface Plate {
  name: string
  icon: SkillIcon
  locker: number
  x: number
  y: number
}

const all = skillGroups.flatMap((g) => g.skills)

const example = (i: number) => all.find((s) => s.name === EXAMPLES[i]) ?? null

/** Two in a row; a third one goes below, centered */
const plates: Plate[] = lockers.flatMap((names, locker) =>
  names.map((name, i) => ({
    name,
    icon: (all.find((s) => s.name === name) ?? all.find((s) => s.name.startsWith(name)))!.icon,
    locker,
    x: center(locker) + (locker - 1) * 0.006 + (names.length === 4 || i < 2 ? (i % 2 ? 0.052 : -0.052) : 0),
    y: i < 2 ? 0.415 : 0.595,
  })),
)

const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function Icon({ icon, className }: { icon: SkillIcon; className?: string }) {
  const { viewBox, path } = skillIcons[icon]
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true">
      <path pathLength={1} d={path} />
    </svg>
  )
}

/** Where a skill was used, with links to the projects, or its note */
function Where({ skill }: { skill: Skill }) {
  const t = site.skills
  if (!skill.used)
    return (
      <span>
        <b>{skill.name}</b>, {skill.note}
      </span>
    )
  const used = skill.used
  return (
    <span>
      <b>{skill.name}</b>, {t.usedIn}{' '}
      {used.map((id, i) => {
        const project = projects.find((p) => p.id === id)
        return (
          <span key={id}>
            {i > 0 && (i === used.length - 1 ? ` ${t.and} ` : ', ')}
            {project ? <Link to={`/projects/${id}`}>{project.name}</Link> : <a href="#experience">AUMOVIO</a>}
          </span>
        )
      })}
    </span>
  )
}

type Mode = 'lockers' | 'turning' | 'board'

/**
 * Dark lockers to search with a flashlight, then a turn to the board where every skill is written.
 * With reduced motion only the board is shown, already written.
 */
export function Skills() {
  const t = site.skills
  const [calm] = useState(prefersReducedMotion)
  const [mode, setMode] = useState<Mode>(calm ? 'board' : 'lockers')
  const [found, setFound] = useState<ReadonlySet<string>>(new Set())
  const [locker, setLocker] = useState(0)
  const [picked, setPicked] = useState<Skill | null>(() => (calm ? example(EXAMPLES.length - 1) : null))
  // Until the visitor picks one, what is circled is only an example
  const [touched, setTouched] = useState(false)
  const [near, setNear] = useState(false)

  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const names = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const turn = useRef<Promise<Turn | null> | null>(null)
  // Where the flashlight points, where it is, and when it was last moved
  const aim = useRef({ x: 0.5, y: 0.5, atX: 0.5, atY: 0.5, moved: 0 })
  // Where the mouse is in the window, so the light also follows it while the page scrolls
  const mouse = useRef<{ x: number; y: number } | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // The scenes load as the section gets close
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '1200px 0px' },
    )
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near || calm) return
    const loading = createTurn(canvas.current!, '/scenes/room/turn.webp')
    turn.current = loading
    return () => {
      loading.then((loaded) => loaded?.dispose())
      turn.current = null
    }
  }, [near, calm])

  /** Turns the head from one view to the other, after `hold` ms still. Without WebGL it is a cut. */
  const look = useCallback(async (from: number, to: number, at: number, hold = 0) => {
    const view = await turn.current
    const el = stage.current
    if (!view || !el || !alive.current) return
    const offset = isPhone() ? 0.5 - center(at) : 0
    const layer = names.current!
    view.draw(from, scene.current!.clientWidth, offset)
    el.dataset.turning = ''
    await new Promise<void>((resolve) => {
      const start = performance.now()
      const step = (now: number) => {
        if (!alive.current) return resolve()
        const q = Math.min(1, Math.max(0, now - start - hold) / TURN_MS)
        const k = from + (to - from) * ease(q)
        // Measured each time: on phones the board shrinks to the height of the lockers first
        const width = scene.current!.clientWidth
        const depth = width * FOCAL
        view.draw(k, width, offset)
        // The names turn with the wall they are on, until they are behind the visitor
        layer.style.transform = `translateZ(${depth}px) rotateY(${k * 90}deg) translateZ(${-depth}px)`
        layer.style.visibility = k > 0.55 ? 'hidden' : ''
        if (q < 1) requestAnimationFrame(step)
        else resolve()
      }
      requestAnimationFrame(step)
    })
  }, [])

  // The panorama leaves in the same frame the new view arrives. Any earlier and the lockers flash by.
  useLayoutEffect(() => {
    if (mode !== 'turning') delete stage.current!.dataset.turning
  }, [mode])

  const busy = useRef(false)

  const toBoard = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setMode('turning')
    setFound(new Set(plates.map((p) => p.name)))
    await wait(900)
    await look(0, 1, locker)
    if (!alive.current) return
    setMode('board')
    busy.current = false
  }, [look, locker])

  const toLockers = async () => {
    if (busy.current) return
    busy.current = true
    setPicked(null)
    setTouched(false)
    setMode('turning')
    await look(1, 0, 0, isPhone() ? 450 : 0)
    if (!alive.current) return
    names.current!.style.transform = ''
    names.current!.style.visibility = ''
    aim.current.moved = 0
    setLocker(0)
    setFound(new Set())
    setMode('lockers')
    busy.current = false
  }

  // Once everything is found, the visitor turns to the board. On phones a finished locker leads to the next.
  useEffect(() => {
    if (mode !== 'lockers' || !found.size) return
    const next = plates.find((p) => !found.has(p.name))
    if (next && next.locker <= locker) return
    const id = setTimeout(() => (next ? setLocker(next.locker) : toBoard()), next ? 1300 : 1700)
    return () => clearTimeout(id)
  }, [found, mode, locker, toBoard])

  // The flashlight follows the pointer. Left alone it wanders: on phones that also finds things.
  useEffect(() => {
    if (mode !== 'lockers') return
    let id = 0
    const start = performance.now()
    const held = new Map<string, number>()
    const tick = (now: number) => {
      id = requestAnimationFrame(tick)
      const a = aim.current
      const phone = isPhone()
      const idle = now - a.moved > 2600
      const s = (now - start) / 1000
      if (mouse.current) {
        const r = scene.current!.getBoundingClientRect()
        a.x = Math.min(1, Math.max(0, (mouse.current.x - r.left) / r.width))
        a.y = Math.min(1, Math.max(0, (mouse.current.y - r.top) / r.height))
        a.moved = now
      }
      if (phone && idle) {
        a.x = center(locker) + 0.075 * Math.sin(s * 0.9)
        a.y = 0.5 + 0.13 * Math.sin(s * 0.43 - 1.2)
      } else if (!a.moved) {
        a.x = 0.5 + 0.34 * Math.sin(s * 0.55)
        a.y = 0.47 + 0.1 * Math.sin(s * 1.1 + 0.6)
      }
      const pull = phone && idle ? 0.06 : 0.2
      a.atX += (a.x - a.atX) * pull
      a.atY += (a.y - a.atY) * pull
      light.current!.style.setProperty('--x', `${a.atX * 100}%`)
      light.current!.style.setProperty('--y', `${a.atY * 100}%`)
      if (!a.moved && !phone) return
      for (const p of plates) {
        const on = Math.hypot(a.atX - p.x, (a.atY - p.y - 0.045) * 0.5625) < 0.036
        const since = held.get(p.name)
        if (!on) held.delete(p.name)
        else if (since === undefined) held.set(p.name, now)
        else if (now - since > 150) setFound((f) => (f.has(p.name) ? f : new Set(f).add(p.name)))
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id)
      if (entry.isIntersecting) id = requestAnimationFrame(tick)
    })
    observer.observe(stage.current!)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(id)
    }
  }, [mode, locker])

  // The mouse is followed anywhere on the page, not only over the lockers. Keyboard focus lets it go.
  useEffect(() => {
    if (mode !== 'lockers') return
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'touch') mouse.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onMove)
      mouse.current = null
    }
  }, [mode])

  const point = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    const r = scene.current!.getBoundingClientRect()
    Object.assign(aim.current, {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
      moved: performance.now(),
    })
  }

  // The board writes itself: each logo is drawn, then its name
  useEffect(() => {
    if (mode !== 'board' || calm) return
    const write = (el: Element, frames: Keyframe[], duration: number, delay: number) =>
      el.animate(frames, { duration, delay, fill: 'backwards' })
    const wipe = [{ clipPath: 'inset(-10% 100% -20% 0)' }, { clipPath: 'inset(-10% -5% -20% 0)' }]
    const drawn = [
      { strokeDasharray: '0 1', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { strokeDasharray: '1 0', opacity: 1 },
    ]
    const running = [...board.current!.querySelectorAll('section')].flatMap((group, column) => {
      let at = 250 + column * 220
      const title = write(group.querySelector('h3')!, wipe, 420, at)
      at += 420
      return [
        title,
        ...[...group.querySelectorAll('button')].flatMap((b) => {
          const logo = write(b.querySelector('path')!, drawn, 420, at)
          const name = write(b.querySelector('span')!, wipe, 300, at + 150)
          at += 280
          return [logo, name]
        }),
      ]
    })
    return () => running.forEach((a) => a.cancel())
  }, [mode, calm])

  // Then it shows how it works, while it is on screen and until the visitor takes over
  useEffect(() => {
    if (mode !== 'board' || calm || touched) return
    let i = 0
    let id = 0
    let written = false
    const next = () => {
      written = true
      setPicked(example(i))
      i += 1
      if (i < EXAMPLES.length) id = window.setTimeout(next, EXAMPLE_MS)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(id)
        if (entry.isIntersecting && i < EXAMPLES.length) id = window.setTimeout(next, written ? 800 : 4300)
      },
      { threshold: 0.3 },
    )
    observer.observe(stage.current!)
    return () => {
      observer.disconnect()
      window.clearTimeout(id)
    }
  }, [mode, calm, touched])

  const pick = (s: Skill) => {
    // Picking the example keeps it: it is the visitor's now
    setPicked(picked === s && touched ? null : s)
    setTouched(true)
  }

  const atBoard = mode === 'board'
  const hint = atBoard ? t.pick : t.find

  return (
    <section id="skills" className={styles.skills}>
      {/* Chalk: rough edges and grain */}
      <svg className={styles.defs} aria-hidden="true">
        <filter id="chalk" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.9" result="d" />
          <feComposite in="d" in2="n" operator="arithmetic" k1=".95" k2=".62" />
        </filter>
      </svg>

      <div className={`${styles.top} pad`}>
        <div>
          <h2>{t.heading}</h2>
          <p className={styles.withMouse}>{hint}</p>
          <p className={styles.byTouch}>{atBoard ? t.pickTouch : t.findTouch}</p>
        </div>
        {!calm && (
          <div className={styles.actions}>
            {mode === 'lockers' && found.size > 0 && (
              <span className={styles.count}>
                {t.count.replace('{found}', String(found.size)).replace('{total}', String(plates.length))}
              </span>
            )}
            <button type="button" className="btn line" aria-disabled={mode === 'turning'} onClick={atBoard ? toLockers : toBoard}>
              {atBoard ? t.back : t.showAll}
            </button>
          </div>
        )}
      </div>

      <div ref={stage} className={styles.stage} data-mode={mode} onPointerMove={point} onPointerDown={point}>
        {!calm && (
          <div
            ref={scene}
            className={styles.lockers}
            inert={mode !== 'lockers'}
            style={{ '--shift': 0.5 - center(locker) } as CSSProperties}
          >
            {near && <img className={styles.dark} src="/scenes/room/dark.webp" alt="" width={1920} height={1080} decoding="sync" />}
            {near &&
              lockers.map((inside, i) => (
                <img
                  key={i}
                  className={styles.lit}
                  data-on={mode !== 'lockers' || inside.every((n) => found.has(n)) || undefined}
                  src="/scenes/room/lit.webp"
                  alt=""
                  width={1920}
                  height={1080}
                  decoding="sync"
                  style={{ clipPath: `inset(0 ${(1 - EDGES[i + 1]) * 100}% 18% ${EDGES[i] * 100}%)` }}
                />
              ))}
            <div ref={light} className={styles.light} aria-hidden="true">
              {near && <img src="/scenes/room/flashlight.webp" alt="" width={1920} height={1080} decoding="sync" />}
              {plates.map((p) => (
                <span key={p.name} className={styles.plate} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
                  <Icon icon={p.icon} />
                  {p.name}
                </span>
              ))}
            </div>
            <div className={styles.space}>
              <div ref={names} className={styles.names}>
                {plates.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className={styles.plate}
                    data-found={found.has(p.name) || undefined}
                    style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                    onFocus={(e) => {
                      if (!e.target.matches(':focus-visible')) return
                      setLocker(p.locker)
                      mouse.current = null
                      Object.assign(aim.current, { x: p.x, y: p.y + 0.045, moved: performance.now() })
                    }}
                  >
                    <Icon icon={p.icon} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <canvas ref={canvas} aria-hidden="true" />

        <div className={styles.board} inert={!atBoard}>
          {near && <img src="/scenes/room/board.webp" alt="" width={1920} height={1080} decoding="sync" />}
          <div ref={board} className={styles.groups}>
            {skillGroups.map((g) => (
              <section key={g.name}>
                <h3>{g.name}</h3>
                <ul>
                  {g.skills.map((s) => (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={picked === s}
                        onClick={() => pick(s)}
                      >
                        <Icon icon={s.icon} className={styles.logo} />
                        <span>{s.name}</span>
                        {/* Drawn faintly under the pointer, and in full once picked */}
                        <svg
                          className={styles.ring}
                          data-on={picked === s || undefined}
                          viewBox="0 0 100 40"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <path pathLength={1} d="M12 7C32 1 78 0 93 11c11 10 2 25-27 27C38 40 8 39 3 25 0 13 16 5 44 3" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.where} data-open={picked ? '' : undefined} aria-live={touched ? 'polite' : 'off'}>
        {picked && <Where skill={picked} />}
      </div>
    </section>
  )
}
