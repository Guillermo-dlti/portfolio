import { scenes } from '../content/scenes'

/** Size of the stands image that the seat blocks are drawn in, in pixels */
export const STANDS_W = scenes.stands.width
export const STANDS_H = scenes.stands.height

const rows = scenes.weekDays
const weeks = Math.floor(scenes.days.length / rows)

// Day centers in image pixels, measured from the top left corner.
const center = (week: number, row: number) => {
  const [u, v] = scenes.days[week * rows + row]
  return [u * STANDS_W, (1 - v) * STANDS_H] as const
}

/**
 * A point between day centers, at a fractional week and row. Beyond the first or last week or row
 * the grid carries on as it was going, so the outer blocks get the same size as their neighbors.
 */
function at(week: number, row: number) {
  const w = Math.min(Math.max(Math.floor(week), 0), weeks - 2)
  const r = Math.min(Math.max(Math.floor(row), 0), rows - 2)
  const s = week - w
  const t = row - r
  const [a, b, c, d] = [center(w, r), center(w + 1, r), center(w, r + 1), center(w + 1, r + 1)]
  const mix = (k: 0 | 1) => (1 - s) * (1 - t) * a[k] + s * (1 - t) * b[k] + (1 - s) * t * c[k] + s * t * d[k]
  return `${mix(0).toFixed(1)},${mix(1).toFixed(1)}`
}

/**
 * Outline of each day's block of seats, as SVG points in image pixels. Blocks follow the
 * perspective of the stands: each one reaches halfway to the next day and the next week.
 */
export const seatBlocks = Array.from({ length: weeks * rows }, (_, i) => {
  const week = Math.floor(i / rows)
  const row = i % rows
  return [
    at(week - 0.5, row - 0.5),
    at(week + 0.5, row - 0.5),
    at(week + 0.5, row + 0.5),
    at(week - 0.5, row + 0.5),
  ].join(' ')
})

/** How brightly a day's seats are lit, from 0 (off) to 4, as in the stands of the prototype. */
export function seatLevel(commits: number) {
  if (commits <= 0) return 0
  if (commits === 1) return 1
  if (commits <= 3) return 2
  if (commits <= 9) return 3
  return 4
}
