import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Brings the #hash section into view when the page is opened with one,
 * such as a direct link to /#awards or coming back to /?project=stack#screen.
 * Web fonts can change the height of the text above once they arrive,
 * so the jump is repeated then, unless the visitor has already scrolled.
 */
export function useHashScroll() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return

    const jump = () => el.scrollIntoView({ block: 'start', behavior: 'instant' })
    jump()
    const landed = window.scrollY
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled && Math.abs(window.scrollY - landed) < 2) jump()
    })
    return () => {
      cancelled = true
    }
  }, [hash, key])
}
