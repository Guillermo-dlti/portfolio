/**
 * The change between two projects on the big screen: its panels go dark in a wave from the left, the
 * content is swapped behind them, and they light up again. Drawn one pixel per panel and scaled up.
 */

export const COLUMNS = 32
export const ROWS = 18
const COVER_MS = 320
const REVEAL_MS = 420
/** Share of the wave that each panel takes to change */
const EDGE = 0.35

// The order of the panels: left to right, unevenly
const order = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const noise = Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1
  return ((i % COLUMNS) / COLUMNS) * 0.62 + noise * 0.38
})

function paint(ctx: CanvasRenderingContext2D, progress: number, covering: boolean) {
  const image = ctx.getImageData(0, 0, COLUMNS, ROWS)
  order.forEach((at, i) => {
    const t = Math.min(1, Math.max(0, (progress * (1 + EDGE) - at) / EDGE))
    // A panel glows faintly as it changes
    const glow = Math.sin(t * Math.PI)
    image.data[i * 4] = 5 + glow * 30
    image.data[i * 4 + 1] = 8 + glow * 46
    image.data[i * 4 + 2] = 12 + glow * 62
    // Panels left dark by a change that was cut short stay dark until this one lights them
    image.data[i * 4 + 3] = covering ? Math.max(image.data[i * 4 + 3], 255 * t) : 255 * (1 - t)
  })
  ctx.putImageData(image, 0, 0)
}

function run(ctx: CanvasRenderingContext2D, covering: boolean, signal: AbortSignal) {
  const duration = covering ? COVER_MS : REVEAL_MS
  return new Promise<void>((resolve) => {
    const start = performance.now()
    const step = (now: number) => {
      if (signal.aborted) return resolve()
      const p = Math.min(1, Math.max(0, now - start) / duration)
      paint(ctx, p, covering)
      if (p < 1) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
}

/** Covers the screen, waits for `swap`, and uncovers it. A new change takes over through `signal`. */
export async function changePanels(canvas: HTMLCanvasElement, swap: () => Promise<unknown>, signal: AbortSignal) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return void (await swap())
  await run(ctx, true, signal)
  if (signal.aborted) return
  await swap()
  if (signal.aborted) return
  await run(ctx, false, signal)
}
