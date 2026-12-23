import { gsap } from './gsap'

/**
 * Brings in a section's view over the one before it. Both stay in place while the text scrolls as usual,
 * so no edge crosses the screen. Each view reaches one screen into its neighbour: see `.view` in the
 * sections' styles.
 */
export function dissolve(view: HTMLElement, section: HTMLElement, start = 'top 92%', end = 'top 12%') {
  return gsap.fromTo(
    view,
    { opacity: 0 },
    {
      opacity: 1,
      ease: 'sine.inOut',
      scrollTrigger: { trigger: section, start, end, scrub: true },
      // A view that is not there yet does not take clicks
      onUpdate() {
        view.style.pointerEvents = this.progress() < 0.6 ? 'none' : ''
      },
    },
  )
}
