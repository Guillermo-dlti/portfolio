import type { Flight } from '../content/types'

/** Layouts at or under this width frame the mirror large in the upper part, as the CSS does. */
const PHONE = 820

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Frame = HTMLImageElement & { ready?: boolean }

/**
 * Frame order for loading: first and last, then halves, quarters and so on,
 * so the whole flight can be shown roughly early and gets finer as more arrive.
 */
function loadOrder(count: number) {
  const order = [0, count - 1]
  let spans: [number, number][] = [[0, count - 1]]
  while (spans.length) {
    const next: [number, number][] = []
    for (const [a, b] of spans) {
      if (b - a < 2) continue
      const m = Math.floor((a + b) / 2)
      order.push(m)
      next.push([a, m], [m, b])
    }
    spans = next
  }
  return order
}

/**
 * Plays the flight on a canvas. Frames load in the background at low priority,
 * a few at a time, and each is decoded before it is drawn so scrolling never waits on it.
 */
export function createFlight(canvas: HTMLCanvasElement, flight: Flight, endSrc: string, onReady: () => void) {
  const ctx = canvas.getContext('2d')
  const frames: Frame[] = []
  const end: Frame = new Image()
  let progress = 0
  let painted = -1
  let started = false
  let stopped = false

  const load = (img: Frame, src: string) =>
    new Promise<void>((resolve) => {
      img.decoding = 'async'
      img.fetchPriority = 'low'
      img.src = src
      img
        .decode()
        .then(() => {
          if (stopped) return
          img.ready = true
          painted = -1
          paint(progress)
          onReady()
        })
        .catch(() => {})
        .finally(resolve)
    })

  /** Starts loading, once. Safe to call again. */
  const start = () => {
    if (started) return
    started = true
    const queue: (() => Promise<void>)[] = loadOrder(flight.frames.length).map((i) => {
      const img: Frame = new Image()
      frames[i] = img
      return () => load(img, flight.frames[i])
    })
    queue.splice(2, 0, () => load(end, endSrc))
    const worker = async () => {
      while (queue.length && !stopped) await queue.shift()!()
    }
    for (let i = 0; i < 4; i++) worker()
  }

  /** The loaded frame closest to k */
  const nearest = (k: number) => {
    for (let d = 0; d < flight.frames.length; d++) {
      if (frames[k - d]?.ready) return frames[k - d]
      if (frames[k + d]?.ready) return frames[k + d]
    }
  }

  /** Draws one frame to cover the canvas. On phones the view closes in on the mirror as the flight lands. */
  const draw = (img: Frame, alpha: number, p: number) => {
    if (!ctx) return
    const w = canvas.width
    const h = canvas.height
    const r = flight.width / flight.height
    const cover = Math.max(w, h * r)
    let size = cover
    let focus = 0.5
    let top = (h - cover / r) / 2
    if (window.innerWidth <= PHONE) {
      const f = smooth(clamp((p - 0.15) / 0.35))
      size = mix(cover, w * 2.05, f)
      focus = mix(0.5, 0.655, f)
      top = mix(top, -h * 0.05, f)
    }
    ctx.globalAlpha = alpha
    ctx.drawImage(img, clamp(w / 2 - size * focus, w - size, 0), top, size, size / r)
  }

  /** Shows the flight at p, from 0 (above the field) to 1 (the finished mirror). Returns whether a frame was drawn. */
  const paint = (p: number) => {
    progress = p
    if (!ctx || p === painted) return false
    const x = p * (flight.frames.length - 1)
    const k = Math.floor(x)
    const t = x - k
    const a = nearest(k)
    if (!a) return false
    painted = p
    ctx.globalAlpha = 1
    ctx.fillStyle = '#0a121c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw(a, 1, p)
    const b = frames[k + 1]
    // The camera move blends from frame to frame; the assembly steps, so its parts never ghost.
    if (k >= flight.assembly - 1) {
      if (t > 0.5 && b?.ready) draw(b, 1, p)
    } else if (t > 0.02 && b?.ready) draw(b, t, p)
    // The last moment settles on the sharper still of the finished mirror
    if (end.ready && p > 0.985) draw(end, clamp((p - 0.985) / 0.012), p)
    return true
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    painted = -1
    paint(progress)
  }

  const stop = () => {
    stopped = true
  }

  return { start, paint, resize, stop, hasFrame: () => painted >= 0 }
}
