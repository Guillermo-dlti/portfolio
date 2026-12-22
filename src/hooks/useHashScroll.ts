import { useEffect } from 'react'
import { useLocation } from 'react-router'

// After the page settles, the section is held this long before letting go
const SETTLE_MS = 2000
// Never held longer than this, even if something keeps the page from finishing its load
const MAX_MS = 15000
// Input that means the visitor is moving on their own
const INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/**
 * Brings the #hash section into view when the page is opened with one,
 * such as a direct link to /#awards or coming back to /?project=stack#screen.
 *
 * On the first load several things move the page after that jump: ScrollRestoration's own
 * smooth scroll, ScrollTrigger refreshing on load, on fonts and when a background tab is shown,
 * and text growing when the web fonts arrive. So the section is held in place until the page
 * has settled, and let go as soon as the visitor scrolls, taps, clicks or presses a key.
 * A reload keeps the browser's own return to where the visitor was.
 */
export function useHashScroll() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return

    // Where the section rests once in view. Near the end of the page it cannot reach the top.
    let rest = 0
    const jump = () => {
      el.scrollIntoView({ block: 'start', behavior: 'instant' })
      rest = el.getBoundingClientRect().top
    }
    jump()
    // Only the page's first entry, which React Router keys "default", is still loading.
    // Later hash changes happen on a page that has settled. A reload, or coming back to the page
    // with the browser's buttons, is left to the browser, which returns the visitor to where they were.
    if (key !== 'default') return
    const load = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (load && load.type !== 'navigate') return
    const started = performance.now()

    let frame = 0
    let timer = 0
    const hold = () => {
      if (Math.abs(el.getBoundingClientRect().top - rest) > 2) jump()
      frame = requestAnimationFrame(hold)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      for (const type of INPUT) window.removeEventListener(type, stop, true)
      window.removeEventListener('load', settle)
      document.removeEventListener('visibilitychange', settle)
    }
    // Each thing that can move the page restarts the wait. A hidden tab waits until it is shown,
    // and the page lets go only once it has loaded and its fonts are in.
    const settled = () =>
      (document.readyState === 'complete' && document.fonts.status === 'loaded') ||
      performance.now() - started > MAX_MS
    function settle() {
      window.clearTimeout(timer)
      if (document.visibilityState !== 'visible') return
      timer = window.setTimeout(() => (settled() ? stop() : settle()), SETTLE_MS)
    }

    for (const type of INPUT) window.addEventListener(type, stop, { capture: true, passive: true })
    window.addEventListener('load', settle)
    document.addEventListener('visibilitychange', settle)
    document.fonts.ready.then(settle)
    frame = requestAnimationFrame(hold)
    settle()
    return stop
  }, [hash, key])
}
