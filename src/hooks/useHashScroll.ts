import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Brings the #hash section into view when the page is opened with one,
 * such as a direct link to /#awards or coming back to /?project=stack#screen.
 */
export function useHashScroll() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    el?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [hash, key])
}
