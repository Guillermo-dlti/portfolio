import type { Image, Media, Shown } from '../content/types'

// Every file in src/assets/material, by its path inside that folder without the extension.
// Content names the files it expects; a file shows up on the site as soon as it is added,
// and until then nothing marks its place.
const files = import.meta.glob<string>('../assets/material/**/*.{webp,jpg,jpeg,png,avif,mp4,webm,pdf}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const VIDEO = ['mp4', 'webm']
const STILL = ['webp', 'avif', 'jpg', 'jpeg', 'png']
const byName = new Map<string, Record<string, string>>()
for (const [path, url] of Object.entries(files)) {
  const match = /material\/(.+)\.(\w+)$/.exec(path)
  if (!match) continue
  const [, name, ext] = match
  byName.set(name, { ...byName.get(name), [ext.toLowerCase()]: url })
}

const first = (found: Record<string, string> | undefined, exts: string[]) =>
  exts.map((e) => found?.[e]).find(Boolean)

/** URL of a material file, such as "resume" for resume.pdf, if it was added. */
export function materialFile(name: string, ext: string) {
  return byName.get(name)?.[ext]
}

/** A still image named `name`, if it was added. The frame it sits in holds its shape. */
export function materialImage(name: string, alt: string): Image | undefined {
  const src = first(byName.get(name), STILL)
  return src ? { src, alt } : undefined
}

/**
 * What a media item shows, or nothing while its file is missing.
 * A video needs a still image with the same name, shown while it loads.
 */
export function shown(media: Media): Shown | undefined {
  if (media.kind === 'image') return media
  const found = byName.get(media.file)
  const still = first(found, STILL)
  const video = first(found, VIDEO)
  if (!still) return undefined
  const base = { alt: media.alt, caption: media.caption }
  return video
    ? { kind: 'video', src: video, poster: still, ...base }
    : { kind: 'image', src: still, ...base }
}
