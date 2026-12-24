import type { Flight } from '../content/types'

/** At or under this width scenes use half the frames, and the flight frames the mirror as the CSS does. */
const PHONE = 820

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Decoded frames kept ready on each side of the one on view */
const AHEAD = 12
/** One frame in this many stays decoded for good, so a fast scroll always has something close to show */
const ANCHOR = 12
/** The frames are 1280 px wide, so a wider canvas would cost time without adding detail */
const MAX_CANVAS = 1920

/**
 * Frame order for loading: first and last, then halves, quarters and so on,
 * so the whole scene can be shown roughly early and gets finer as more arrive.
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

interface Options {
  /** A sharper still to settle on at the end */
  end?: string
  /** On phones, closes in on the mirror as the flight lands */
  closeIn?: boolean
  /** Called when a frame can be shown */
  onReady: () => void
}

/**
 * Plays a camera move, such as the walk or the flight, on a canvas. Files load in the background at low priority, a few at a time.
 * Only the frames around the one on view stay decoded, and decoding happens off the main thread,
 * so scrolling never waits on it and memory stays low. Phones use every other frame.
 */
export function createFlight(canvas: HTMLCanvasElement, flight: Flight, { end: endSrc, closeIn, onReady }: Options) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const last = flight.frames.length - 1
  const sources = window.innerWidth <= PHONE ? flight.frames.filter((_, i) => i % 2 === 0 || i === last) : flight.frames
  const count = sources.length
  const files: Blob[] = []
  const frames: (ImageBitmap | undefined)[] = []
  const decoding = new Set<number>()
  let end: ImageBitmap | undefined
  let progress = 0
  let painted = -1
  let started = false
  let stopped = false

  const current = () => Math.round(progress * (count - 1))
  const wanted = (i: number) => i % ANCHOR === 0 || i === count - 1 || Math.abs(i - current()) <= AHEAD

  const repaint = () => {
    painted = -1
    paint(progress)
  }

  const decode = async (i: number) => {
    if (!files[i] || frames[i] || decoding.has(i)) return
    decoding.add(i)
    try {
      const bitmap = await createImageBitmap(files[i])
      if (stopped || !wanted(i)) bitmap.close()
      else {
        frames[i] = bitmap
        // Only a frame next to the one on view changes what is drawn
        if (painted < 0 || Math.abs(i - current()) <= ANCHOR) repaint()
        onReady()
      }
    } catch {
      // A frame that fails is skipped: the closest one stands in
    } finally {
      decoding.delete(i)
    }
  }

  /** Decodes the frames around the one on view and lets go of the rest */
  const keepAround = (k: number) => {
    for (let d = 0; d <= AHEAD; d++) {
      decode(k + d)
      decode(k - d)
    }
    frames.forEach((frame, i) => {
      if (!frame || wanted(i)) return
      frame.close()
      frames[i] = undefined
    })
  }

  const fetchFile = async (src: string) => {
    const response = await fetch(src, { priority: 'low' })
    if (!response.ok) throw new Error(src)
    return response.blob()
  }

  /** Starts loading, once. Safe to call again. */
  const start = () => {
    if (started) return
    started = true
    const queue: (() => Promise<void>)[] = loadOrder(count).map((i) => async () => {
      files[i] = await fetchFile(sources[i])
      if (wanted(i)) await decode(i)
    })
    if (endSrc)
      queue.splice(2, 0, async () => {
        const bitmap = await createImageBitmap(await fetchFile(endSrc))
        if (stopped) return bitmap.close()
        end = bitmap
        repaint()
      })
    const worker = async () => {
      while (queue.length && !stopped) await queue.shift()!().catch(() => {})
    }
    for (let i = 0; i < 6; i++) worker()
  }

  /** The decoded frame closest to k */
  const nearest = (k: number) => {
    for (let d = 0; d < count; d++) {
      const frame = frames[k - d] ?? frames[k + d]
      if (frame) return frame
    }
  }

  /** Draws one frame to cover the canvas */
  const draw = (img: ImageBitmap, alpha: number, p: number) => {
    if (!ctx) return
    const w = canvas.width
    const h = canvas.height
    const r = flight.width / flight.height
    const cover = Math.max(w, h * r)
    let size = cover
    let focus = 0.5
    let top = (h - cover / r) / 2
    if (closeIn && window.innerWidth <= PHONE) {
      const f = smooth(clamp((p - 0.24) / 0.45))
      size = mix(cover, w * 2.05, f)
      focus = mix(0.5, 0.655, f)
      top = mix(top, -h * 0.05, f)
    }
    ctx.globalAlpha = alpha
    ctx.drawImage(img, clamp(w / 2 - size * focus, w - size, 0), top, size, size / r)
  }

  /** Shows the move at p, from 0 to 1. Returns whether a frame was drawn. */
  const paint = (p: number) => {
    progress = p
    if (!ctx || p === painted) return false
    const k = current()
    keepAround(k)
    const a = nearest(k)
    if (!a) return false
    painted = p
    // On phones the frame ends above the bottom of the canvas
    ctx.globalAlpha = 1
    ctx.fillStyle = '#0a121c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw(a, 1, p)
    // The last moment settles on the sharper still of the finished mirror
    if (end && p > 0.985) draw(end, clamp((p - 0.985) / 0.012), p)
    return true
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, MAX_CANVAS / canvas.clientWidth))
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    repaint()
  }

  const stop = () => {
    stopped = true
    frames.forEach((frame) => frame?.close())
    frames.length = 0
    end?.close()
    end = undefined
  }

  return { start, paint, resize, stop, hasFrame: () => painted >= 0 }
}
