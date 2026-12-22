import { site } from '../content/site'

/** Framed space for material that is still missing. */
export function ToAdd({ label, note = site.toAdd }: { label: string; note?: string }) {
  return (
    <div className="slot">
      <b>{label}</b>
      {note}
    </div>
  )
}
