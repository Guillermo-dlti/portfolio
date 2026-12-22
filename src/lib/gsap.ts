import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Web fonts change the height of the text, and with it where each scene starts and ends.
document.fonts.ready.then(() => ScrollTrigger.refresh())

/** Media query for scenes that move. With reduced motion, each scene stays a still image. */
export const MOTION = '(prefers-reduced-motion: no-preference)'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { gsap, ScrollTrigger, useGSAP }
