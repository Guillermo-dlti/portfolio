import { useEffect } from 'react'
import { site } from '../content/site'

/**
 * Sets the tab title. index.html already holds a <title> for the first load,
 * so this updates that one instead of adding a second.
 */
export function PageTitle({ title }: { title?: string }) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : site.name
  }, [title])
  return null
}
