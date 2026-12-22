import expo from '../assets/awards/expo.webp'
import gpaBig from '../assets/awards/gpa_big.webp'
import gpa from '../assets/awards/gpa.webp'
import { materialImage } from '../lib/material'
import type { Award } from './types'

// A certificate image shows up once it is added to src/assets/material/awards as <id>.webp.
// Until then the case holds a card with the award's name.
export const awards: Award[] = [
  {
    id: 'expo',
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
    id: 'academic-excellence',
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
    id: 'scholarship',
    name: 'Academic Talent Scholarship',
    by: 'Tecnológico de Monterrey',
    text: 'Scholarship for academic merit.',
    image: materialImage('awards/scholarship', 'Academic Talent Scholarship certificate'),
  },
  {
    id: 'english',
    name: 'English, C1',
    by: 'Pearson English International Certificate',
    text: 'Also 130 on the Duolingo English Test.',
    image: materialImage('awards/english', 'Pearson English International Certificate, level C1'),
  },
  {
    id: 'german',
    name: 'German, B1',
    by: 'ÖSD',
    text: 'Intermediate German.',
    image: materialImage('awards/german', 'ÖSD German certificate, level B1'),
  },
  {
    id: 'aws',
    name: 'AWS Cloud Practitioner Essentials',
    by: 'Amazon Web Services',
    text: 'Completed course on cloud fundamentals.',
    image: materialImage('awards/aws', 'AWS Cloud Practitioner Essentials certificate'),
  },
  {
    id: 'udemy',
    name: 'The Web Developer Bootcamp 2025',
    by: 'Udemy',
    text: 'Completed course on full-stack web development.',
    image: materialImage('awards/udemy', 'The Web Developer Bootcamp 2025 certificate from Udemy'),
  },
]
