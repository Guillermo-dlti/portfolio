/**
 * The change between two projects on the big screen, like the LED wall of a stadium. The wall is drawn in
 * a worker (panels.worker.ts) over the page's own content, which is copied here as pictures.
 * Without workers or WebGL the change is a cut.
 */

export type ToPanels =
  | { type: 'canvas'; canvas: OffscreenCanvas }
  | { type: 'size'; width: number; height: number }
  | { type: 'picture'; id: string; image: ImageBitmap }
  | {
      type: 'change'
      from: string
      to: string
      side: 1 | -1
      lights: [number, number]
      modules: [number, number]
    }
export type FromPanels = { type: 'started' | 'ended'; to: string } | { type: 'failed' }

/** Size of a light of the wall in CSS pixels, and how many lights a module has on each side */
const LIGHT = 6
const MODULE = 9
const MAX_WIDTH = 1700

/** Copies a slot of the screen to a canvas: its image, its shade and its words, each where the page has it */
function picture(slot: HTMLElement, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const box = slot.getBoundingClientRect()
  ctx.scale(width / box.width, height / box.height)
  ctx.translate(-box.left, -box.top)

  const face = slot.firstElementChild!
  ctx.fillStyle = getComputedStyle(face).backgroundColor
  ctx.fillRect(box.left, box.top, box.width, box.height)
  const image = slot.querySelector('img')
  if (image?.naturalWidth) {
    // As object-fit: cover from the top left corner
    const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight)
    ctx.drawImage(image, 0, 0, box.width / scale, box.height / scale, box.left, box.top, box.width, box.height)
    const cap = slot.querySelector('[data-shade]')!.getBoundingClientRect()
    const shade = ctx.createLinearGradient(0, cap.top, 0, cap.bottom)
    shade.addColorStop(0, 'rgb(3 6 10 / 0)')
    shade.addColorStop(1, 'rgb(3 6 10 / 0.92)')
    ctx.fillStyle = shade
    ctx.fillRect(cap.left, cap.top, cap.width, cap.height)
  }

  if (!image) {
    // The faint dots behind the words, as in the card's own background
    ctx.fillStyle = 'rgb(120 160 190 / 0.13)'
    ctx.beginPath()
    for (let y = box.top + 3.5; y < box.bottom; y += 7)
      for (let x = box.left + 3.5; x < box.right; x += 7) {
        ctx.moveTo(x + 1.2, y)
        ctx.arc(x, y, 1.2, 0, 7)
      }
    ctx.fill()
  }

  // Letter by letter, so lines and spacing match without laying the text out again
  const texts = document.createTreeWalker(slot, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (texts.nextNode()) {
    const node = texts.currentNode as Text
    const style = getComputedStyle(node.parentElement!)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.fillStyle = style.color
    const ascent = ctx.measureText('H').fontBoundingBoxAscent
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const at = range.getBoundingClientRect()
      ctx.fillText(node.data[i], at.left, Math.round(at.top + ascent))
    }
  }
  return createImageBitmap(canvas)
}

export class Panels {
  private host: HTMLElement
  private canvas = document.createElement('canvas')
  private worker: Worker | null = null
  private on: HTMLElement | null = null
  /** The project the wall shows or goes to, and the pictures it has, all of one size */
  private target = ''
  private sent = new Set<string>()
  private size = ''
  private busy = false
  private request = 0

  constructor(host: HTMLElement) {
    this.host = host
    this.canvas.setAttribute('aria-hidden', 'true')
    this.canvas.style.visibility = 'hidden'
  }

  /** Shows a slot at once */
  cut(slot: HTMLElement) {
    this.request++
    this.busy = false
    this.canvas.style.visibility = 'hidden'
    this.put(slot)
  }

  /** Makes the wall ready ahead of a change to this slot */
  async prepare(slot: HTMLElement) {
    if (!this.on || !this.begin()) return
    await this.send(this.on)
    await this.send(slot)
  }

  async change(slot: HTMLElement, side: 1 | -1) {
    const from = this.on
    if (!from || slot.dataset.project === this.target) return
    this.target = slot.dataset.project!
    const request = ++this.request
    if (!this.begin()) return this.cut(slot)
    await this.send(from)
    await this.send(slot)
    // Another change came while the pictures were being made
    if (request !== this.request) return
    const { width, height } = this.host.getBoundingClientRect()
    const across = Math.round(width / LIGHT / MODULE)
    const down = Math.round(height / LIGHT / MODULE)
    this.post({
      type: 'change',
      from: from.dataset.project!,
      to: this.target,
      side,
      lights: [across * MODULE, down * MODULE],
      modules: [across, down],
    })
    // If the wall does not answer, the project still changes
    setTimeout(() => request === this.request && !this.busy && this.on !== slot && this.fail(slot), 1500)
  }

  dispose() {
    this.request++
    this.worker?.terminate()
    this.canvas.remove()
    if (this.on) delete this.on.dataset.on
  }

  private put(slot: HTMLElement) {
    if (this.on) delete this.on.dataset.on
    slot.dataset.on = ''
    this.on = slot
    this.target = slot.dataset.project!
  }

  private fail(slot?: HTMLElement) {
    this.worker?.terminate()
    this.worker = null
    this.size = 'none'
    this.cut(slot ?? this.host.querySelector<HTMLElement>(`[data-project="${this.target}"]`)!)
  }

  private post(message: ToPanels, transfer: Transferable[] = []) {
    this.worker?.postMessage(message, transfer)
  }

  /** Starts the worker the first time, and fits the wall to the screen's size */
  private begin() {
    if (this.size === 'none') return false
    if (!this.worker) {
      if (!this.canvas.transferControlToOffscreen || !window.Worker) {
        this.size = 'none'
        return false
      }
      this.host.append(this.canvas)
      const offscreen = this.canvas.transferControlToOffscreen()
      this.worker = new Worker(new URL('./panels.worker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = ({ data }: MessageEvent<FromPanels>) => this.hear(data)
      this.worker.onerror = () => this.fail()
      this.post({ type: 'canvas', canvas: offscreen }, [offscreen])
    }
    const box = this.host.getBoundingClientRect()
    const scale = Math.min(window.devicePixelRatio, 2, MAX_WIDTH / box.width)
    const size = [Math.round(box.width * scale), Math.round(box.height * scale)]
    if (this.size !== size.join()) {
      this.size = size.join()
      this.sent.clear()
      this.busy = false
      this.post({ type: 'size', width: size[0], height: size[1] })
    }
    return true
  }

  private async send(slot: HTMLElement) {
    const id = slot.dataset.project!
    const size = this.size
    if (this.sent.has(id)) return
    await Promise.all([slot.querySelector('img')?.decode().catch(() => {}), document.fonts.ready])
    if (this.sent.has(id) || this.size !== size) return
    const [width, height] = size.split(',').map(Number)
    this.sent.add(id)
    const image = await picture(slot, width, height)
    if (this.size === size) this.post({ type: 'picture', id, image }, [image])
  }

  private hear(message: FromPanels) {
    if (message.type === 'failed') return this.fail()
    if (message.to !== this.target) return
    if (message.type === 'started') {
      // The wall now shows the same as the page did, so the page changes behind it
      this.busy = true
      this.canvas.getAnimations().forEach((a) => a.cancel())
      this.canvas.style.visibility = 'visible'
      this.put(this.host.querySelector<HTMLElement>(`[data-project="${message.to}"]`)!)
    } else {
      this.busy = false
      const fade = this.canvas.animate([{ opacity: 1 }, { opacity: 0 }], 120)
      fade.onfinish = () => (this.canvas.style.visibility = 'hidden')
    }
  }
}
