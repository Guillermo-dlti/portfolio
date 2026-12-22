import expo from '../assets/awards/expo.webp'
import gpaBig from '../assets/awards/gpa_big.webp'
import gpa from '../assets/awards/gpa.webp'
import type { Award } from './types'

// An award without an image shows "Certificate to add" in its case.
export const awards: Award[] = [
  {
    name: 'First place, Expo Ingenierías',
    by: 'Tecnológico de Monterrey, November 2025',
    text: 'For the Smart Mirror, in the physical prototype category.',
    image: {
      src: expo,
      alt: 'First place certificate from Expo Ingenierías',
      width: 700,
      height: 960,
    },
  },
  {
    name: 'Academic excellence',
    by: 'Tecnológico de Monterrey, August to December 2025',
    text: 'Ranked first in the program by GPA in semesters one and three. Overall GPA: 98.52 out of 100.',
    image: {
      src: gpa,
      alt: 'Guillermo on stage holding his academic excellence certificate',
      width: 900,
      height: 875,
    },
    large: {
      src: gpaBig,
      alt: 'Guillermo on stage holding his academic excellence certificate',
      width: 1200,
      height: 1088,
    },
  },
  {
    name: 'Academic Talent Scholarship',
    by: 'Tecnológico de Monterrey',
    text: 'Scholarship for academic merit.',
  },
  {
    name: 'English, C1',
    by: 'Pearson English International Certificate',
    text: 'Also 130 on the Duolingo English Test.',
  },
  {
    name: 'German, B1',
    by: 'ÖSD',
    text: 'Intermediate German.',
  },
  {
    name: 'AWS Cloud Practitioner Essentials',
    by: 'Amazon Web Services',
    text: 'Completed course on cloud fundamentals.',
  },
  {
    name: 'The Web Developer Bootcamp 2025',
    by: 'Udemy',
    text: 'Completed course on full-stack web development.',
  },
]
