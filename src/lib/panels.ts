/**
 * The change between two projects on the big screen: the new one is drawn across it behind a band of lit
 * panels. Only transforms move, so the browser runs it apart from the page's own work and it never waits.
 */

const DURATION = 900
const EASING = 'cubic-bezier(0.6, 0, 0.2, 1)'
const BAND = { columns: 16, rows: 36 }

/** The band as an image, one pixel per panel: solid in the middle, scattered towards both sides */
export function drawBand() {
  const canvas = document.createElement('canvas')
  canvas.width = BAND.columns
  canvas.height = BAND.rows
  const ctx = canvas.getContext('2d')
  if (!ctx) return 'none'
  for (let y = 0; y < BAND.rows; y++) {
    for (let x = 0; x < BAND.columns; x++) {
      const noise = Math.abs(Math.sin((y * BAND.columns + x) * 127.1 + 3.7) * 43758.5453) % 1
      const middle = 1 - Math.abs((x + 0.5) / BAND.columns - 0.5) * 2
      if (noise > middle * 1.35) continue
      const glow = middle * (0.55 + noise * 0.45)
      ctx.fillStyle = `rgb(${8 + glow * 38} ${13 + glow * 60} ${20 + glow * 80})`
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return `url(${canvas.toDataURL()})`
}

type Slot = { el: HTMLElement; moves: Animation[]; leaving: boolean }

/**
 * Keeps the projects on the screen in order, the last one on top. A slot holds a window that slides in and
 * its content, which slides the other way and so stays still, and the band on the window's edge.
 */
export class Panels {
  private stack: Slot[] = []

  show(el: HTMLElement, direction: 1 | -1 | 0) {
    const top = this.stack.at(-1)
    if (top?.el === el) return void (top.leaving && this.turnBack(top))
    // Going back before the change ends: it plays backwards from where it is
    if (top?.moves.length && !top.leaving && this.stack.at(-2)?.el === el) return this.turnBack(top)
    if (this.stack.some((slot) => slot.el === el)) [...this.stack].reverse().forEach((slot) => this.settle(slot))
    if (this.stack.at(-1)?.el === el) return

    const slot: Slot = { el, moves: [], leaving: false }
    this.stack.push(slot)
    this.stack.forEach((s, i) => (s.el.style.zIndex = String(i)))
    el.dataset.on = ''
    if (!direction) return this.settle(slot)

    el.dataset.from = direction > 0 ? 'right' : 'left'
    const slide = (part: string, from: number) =>
      el
        .querySelector(`[data-part="${part}"]`)!
        .animate([{ transform: `translateX(${from}%)` }, { transform: 'none' }], {
          duration: DURATION,
          easing: EASING,
          fill: 'both',
        })
    slot.moves = [slide('window', direction * 100), slide('content', direction * -100), slide('band', direction * 100)]
    slot.moves[0].onfinish = () => this.settle(slot)
  }

  clear() {
    this.stack.forEach((slot) => {
      slot.moves.forEach((move) => move.cancel())
      delete slot.el.dataset.on
    })
    this.stack = []
  }

  private turnBack(slot: Slot) {
    slot.leaving = !slot.leaving
    slot.moves.forEach((move) => move.reverse())
  }

  /** Ends a change: the slot covers the ones below it, or goes away if it was leaving */
  private settle(slot: Slot) {
    const at = this.stack.indexOf(slot)
    if (at < 0) return
    const gone = slot.leaving ? this.stack.splice(at, 1) : this.stack.splice(0, at)
    gone.forEach(({ el, moves }) => {
      delete el.dataset.on
      moves.forEach((move) => move.cancel())
    })
    slot.moves.forEach((move) => move.cancel())
    slot.moves = []
  }
}
