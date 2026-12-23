import type { Kick, KickPoint } from '../content/types'

/** Drawn larger than life, more so the farther it is, so it still reads as a ball at the posts */
const ballScale = (t: number) => 1.35 + 1.25 * t
/** Frames in the sprite: one full turn, end over end */
const SPIN_FRAMES = 24
const TURNS = 3.5
const DURATION = 2100

/** Point of the path at t, from 0 (leaving the tee) to 1 (in the seats) */
function at(path: readonly KickPoint[], t: number): KickPoint {
  const x = Math.min(Math.max(t, 0), 1) * (path.length - 1)
  const i = Math.min(Math.floor(x), path.length - 2)
  const a = path[i]
  const b = path[i + 1]
  const mix = (k: 0 | 1 | 2 | 3) => a[k] + (b[k] - a[k]) * (x - i)
  return [mix(0), mix(1), mix(2), mix(3)]
}

/** Places the ball over the scene at one moment of the path */
export function placeBall(ball: HTMLElement, path: readonly KickPoint[], t: number) {
  const stage = ball.parentElement!
  const w = stage.clientWidth
  const h = stage.clientHeight
  const [x, y, size] = at(path, t)
  const px = size * h * ballScale(t)
  ball.style.transform = `translate(${x * w - px / 2}px, ${y * h - px / 2}px) scale(${px / ball.offsetWidth})`
  const frame = Math.floor(t * TURNS * SPIN_FRAMES) % SPIN_FRAMES
  ball.style.backgroundPosition = `${(frame / (SPIN_FRAMES - 1)) * 100}% 0`
  // It is lost in the dark of the stands
  ball.style.opacity = String(Math.min(1, Math.max(0, (1 - t) / 0.12)))
}

/** Share of the path at which the ball reaches the posts */
export function atPosts(path: readonly KickPoint[]) {
  return path.findIndex((p) => p[3] >= 0) / (path.length - 1)
}

/** Kicks the ball. Calls onPosts as it reaches the posts. Returns a function that stops it. */
export function kick(ball: HTMLElement, path: Kick['wide'], onPosts: () => void) {
  const posts = atPosts(path)
  const start = performance.now()
  let passed = false
  let id = 0
  const tick = (now: number) => {
    const t = Math.min(1, Math.max(0, now - start) / DURATION)
    placeBall(ball, path, t)
    if (!passed && t >= posts) {
      passed = true
      onPosts()
    }
    if (t < 1) id = requestAnimationFrame(tick)
  }
  id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}
