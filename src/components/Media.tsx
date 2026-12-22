import type { Media as MediaItem } from '../content/types'
import { shown } from '../lib/material'

interface Props {
  media: MediaItem
  className?: string
  /** Load right away, for media in the first screen */
  eager?: boolean
}

/**
 * A content image, or a video with its still image until it plays. Videos never play on their own:
 * they load nothing but the still image until asked. Nothing is shown while a file is missing.
 */
export function Media({ media, className, eager = false }: Props) {
  const m = shown(media)
  if (!m) return null
  if (m.kind === 'video') {
    return (
      <video
        className={className}
        src={m.src}
        poster={m.poster}
        aria-label={m.alt}
        controls
        muted
        playsInline
        preload="none"
      />
    )
  }
  return (
    <img
      className={className}
      src={m.src}
      alt={m.alt}
      width={m.width}
      height={m.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
