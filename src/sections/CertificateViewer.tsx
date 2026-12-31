import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { site } from '../content/site'
import type { Award } from '../content/types'
import { prefersReducedMotion } from '../lib/gsap'
import styles from './CertificateViewer.module.css'

interface Props {
  award: Award | null
  /** The piece in the hall this award belongs to: it grows from there, and goes back there */
  origin: () => HTMLElement | null
  onStep: (dir: number) => void
  /** Whether there is an award before and after this one */
  before: boolean
  after: boolean
  onClose: () => void
}

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const SWIPE = 40

/** Where the picture itself is, inside a box that holds it whole */
function pictureBox(el: HTMLElement) {
  const box = el.getBoundingClientRect()
  if (!(el instanceof HTMLImageElement) || !el.naturalWidth) return box
  const scale = Math.min(box.width / el.naturalWidth, box.height / el.naturalHeight)
  const width = el.naturalWidth * scale
  const height = el.naturalHeight * scale
  return new DOMRect(box.x + (box.width - width) / 2, box.y + (box.height - height) / 2, width, height)
}

/** The transform that puts one box over another */
function over(from: DOMRect, to: DOMRect) {
  const x = from.x + from.width / 2 - (to.x + to.width / 2)
  const y = from.y + from.height / 2 - (to.y + to.height / 2)
  return `translate(${x}px, ${y}px) scale(${from.width / to.width})`
}

/**
 * A piece taken out of its case: large, with its description below. Without a certificate image it is
 * a card with the award's name. Closes with Esc, the Close button or a click outside.
 */
export function CertificateViewer({ award, origin, onStep, before, after, onClose }: Props) {
  const t = site.awards
  const dialog = useRef<HTMLDialogElement>(null)
  const piece = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const arrows = useRef<(HTMLButtonElement | null)[]>([])

  // An award can have several images. Each one opens on its first.
  const [page, setPage] = useState({ award: '', at: 0 })

  // Only opens here. Closing goes through the dialog, whose close event tells the parent.
  // The browser then returns focus to the case that opened it.
  useLayoutEffect(() => {
    const el = dialog.current
    if (!el || !award || el.open) return
    closing.current = false
    delete el.dataset.closing
    const from = origin()
    const start = from && pictureBox(from)
    el.showModal()
    if (!start || prefersReducedMotion()) return
    // Its size is known before it loads: the images carry their width and height
    const target = piece.current!.firstElementChild as HTMLElement
    piece.current!.animate([{ transform: over(start, target.getBoundingClientRect()) }, { transform: 'none' }], {
      duration: 480,
      easing: EASE,
    })
  }, [award, origin])

  // Going to the next or the previous one
  const shown = useRef<string | null>(null)
  const dir = useRef(1)
  useEffect(() => {
    const changed = shown.current !== null && award !== null && shown.current !== award.id
    shown.current = award?.id ?? null
    if (!changed || prefersReducedMotion()) return
    piece.current?.animate(
      [
        { opacity: 0, transform: `translateX(${dir.current * 60}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 300, easing: EASE },
    )
  }, [award])

  const step = (d: number) => {
    if (d < 0 ? !before : !after) return
    dir.current = d
    setPage({ award: '', at: 0 })
    // The small images go away with their award: focus moves on, or the keys would stop working
    if (document.activeElement?.closest('[role="group"]')) arrows.current[d < 0 ? 0 : 1]?.focus()
    onStep(d)
  }

  const close = async () => {
    const el = dialog.current
    if (!el || closing.current) return
    const to = origin()
    if (to && piece.current && !prefersReducedMotion()) {
      closing.current = true
      el.dataset.closing = ''
      const target = piece.current.firstElementChild as HTMLElement
      await piece.current
        .animate([{ transform: 'none' }, { transform: over(pictureBox(to), pictureBox(target)) }], {
          duration: 320,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        })
        .finished.catch(() => {})
    }
    el.close()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
    else return
    e.preventDefault()
  }

  const from = useRef<number | null>(null)
  const onPointerDown = (e: PointerEvent) => {
    from.current = e.pointerType === 'touch' ? e.clientX : null
  }
  const onPointerUp = (e: PointerEvent) => {
    if (from.current === null) return
    const moved = e.clientX - from.current
    from.current = null
    if (Math.abs(moved) >= SWIPE) step(moved < 0 ? 1 : -1)
  }

  const pages = [{ label: t.certificate, image: award?.large ?? award?.image }, ...(award?.more ?? [])].filter(
    (p) => p.image,
  )
  const at = page.award === award?.id ? page.at : 0
  const image = pages[at]?.image

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-labelledby="certificate-title"
      onClose={() => {
        setPage({ award: '', at: 0 })
        onClose()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (from.current = null)}
      onClick={(e) => {
        // Anything around the piece and its words is outside
        if (!(e.target as Element).closest('[data-inside]')) close()
      }}
    >
      {award && (
        <div className={styles.layout} data-pages={pages.length > 1 || undefined}>
          <div key={award.id} ref={piece} className={styles.piece}>
            {image ? (
              <img
                key={image.src}
                data-inside
                data-turned={page.award === award.id || undefined}
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
              />
            ) : (
              <div data-inside className={styles.card}>
                <h3 id="certificate-title">{award.name}</h3>
                <p>{award.by}</p>
              </div>
            )}
          </div>
          {pages.length > 1 && (
            <div data-inside className={styles.pages} role="group" aria-label={t.pagesLabel}>
              {pages.map((p, i) => (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={i === at}
                  onClick={() => setPage({ award: award.id, at: i })}
                >
                  <img src={p.image!.src} alt="" width={p.image!.width} height={p.image!.height} />
                  {p.label}
                </button>
              ))}
            </div>
          )}
          <div data-inside className={styles.text} aria-live="polite">
            {image && (
              <>
                <h3 id="certificate-title">{award.name}</h3>
                <p className={styles.by}>{award.by}</p>
              </>
            )}
            <p>{award.text}</p>
          </div>
        </div>
      )}
      <div data-inside className={styles.controls}>
        <button
          ref={(el) => void (arrows.current[0] = el)}
          type="button"
          className="btn line"
          aria-label={t.previous}
          aria-disabled={!before}
          onClick={() => step(-1)}
        >
          ‹
        </button>
        <button type="button" className="btn" onClick={close}>
          {t.close}
        </button>
        <button
          ref={(el) => void (arrows.current[1] = el)}
          type="button"
          className="btn line"
          aria-label={t.next}
          aria-disabled={!after}
          onClick={() => step(1)}
        >
          ›
        </button>
      </div>
    </dialog>
  )
}
