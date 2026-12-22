import type { Media as MediaItem } from '../content/types'
import { ToAdd } from './ToAdd'

interface Props {
  media: MediaItem
  className?: string
  /** Load right away, for media in the first screen */
  eager?: boolean
}

/** A content image, or the "to add" space when it is missing. */
export function Media({ media, className, eager = false }: Props) {
  if (media.kind === 'toAdd') return <ToAdd label={media.label} />
  return (
    <img
      className={className}
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
