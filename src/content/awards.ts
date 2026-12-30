import expo from '../assets/awards/expo.webp'
import gpaBig from '../assets/awards/gpa_big.webp'
import { materialImage } from '../lib/material'
import type { Award } from './types'

// A certificate image shows up once it is added to src/assets/material/awards as <id>.webp.
// The birth dates and certificate numbers on them are covered.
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
    id: 'third-semester',
    name: 'Highest GPA, third semester',
    by: 'Tecnológico de Monterrey, August to December 2025',
    text: 'First in the program, with 99.16 out of 100. Overall GPA: 98.52 out of 100.',
    image: materialImage('awards/third-semester', 'Recognition for a GPA of 99.16 in the third semester'),
    more: [
      {
        label: 'On stage',
        image: {
          src: gpaBig,
          alt: 'Guillermo on stage holding his academic excellence certificate',
          width: 1200,
          height: 1088,
        },
      },
    ],
  },
  {
    id: 'first-semester',
    name: 'Highest GPA, first semester',
    by: 'Tecnológico de Monterrey, August to December 2024',
    text: 'First in the program, with 99.27 out of 100.',
    image: materialImage('awards/first-semester', 'Recognition for a GPA of 99.27 in the first semester'),
  },
  {
    id: 'high-school',
    name: 'Honorable Mention for Excellence',
    by: 'Tecnológico de Monterrey, high school, May 2024',
    text: 'Graduated from high school with the highest GPA in the whole graduating class.',
    image: materialImage('awards/high-school', 'Honorable Mention for Excellence diploma from high school'),
  },
  {
    id: 'scholarship',
    name: 'Academic Talent Scholarship',
    by: 'Tecnológico de Monterrey, April 2024',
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
    text: 'Passed all four modules: reading, listening, writing and speaking.',
    image: materialImage('awards/german', 'ÖSD German certificate, level B1'),
    more: ['Reading', 'Listening', 'Writing', 'Speaking'].map((label) => ({
      label,
      image: materialImage(`awards/german-${label.toLowerCase()}`, `ÖSD German certificate, level B1, ${label} module`),
    })),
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
