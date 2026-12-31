import me from '../assets/about/me.webp'
import type { Site } from './types'

export const site: Site = {
  name: 'Guillermo de la Torre',
  url: 'https://portfolio-five-rust-zbxe6oojd5.vercel.app',
  nameLines: ['Guillermo', 'de la Torre'],
  description:
    'Guillermo de la Torre, software engineering intern at AUMOVIO and computer science student at Tec de Monterrey.',
  skipLink: 'Skip to content',
  navLabel: 'Sections',
  nav: [
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'awards', label: 'Awards' },
    { id: 'github', label: 'GitHub' },
    { id: 'about', label: 'About' },
  ],
  home: {
    intro:
      'Software engineering intern at AUMOVIO and computer science student at Tec de Monterrey. Looking for a summer 2027 internship.',
    primary: { label: 'See my experience', href: '#experience' },
    secondary: { label: 'Projects', href: '#projects' },
  },
  projects: {
    featuredId: 'smart-mirror',
    featuredText:
      'A mirror that recognizes who is using it and shows their day. First place at Expo Ingenierías 2025.',
    defaultId: 'routing',
    openProject: 'Open project',
    allProjects: 'All projects',
    viewCode: 'View code',
    screenLabel: 'All projects',
    pickerLabel: 'Choose a project',
    openPrefix: 'Open',
    previous: 'Previous project',
    next: 'Next project',
    pause: 'Stop changing projects',
    play: 'Change projects automatically',
  },
  projectPage: {
    navLabel: 'Project pages',
    back: 'Back to the stadium',
    next: 'Next:',
    backShort: 'Back',
    nextShort: 'Next',
    mine: 'What I did',
    tech: 'Built with',
    how: 'How it works',
  },
  skills: {
    heading: 'What I work with',
    find: 'The lights are off. Move the flashlight to find what is inside.',
    findTouch: 'The lights are off. Tap or drag to point the flashlight and find what is inside.',
    pick: 'Click any skill to see where I have used it.',
    pickTouch: 'Tap any skill to see where I have used it.',
    showAll: 'Show me everything',
    back: 'Back to the lockers',
    count: '{found} of {total} found',
    usedIn: 'used in',
    and: 'and',
  },
  awards: {
    heading: 'Awards and certificates',
    intro: 'Walk the hall, and click any piece to see it up close.',
    introTouch: 'Walk the hall, and tap any piece to see it up close.',
    inView: '{cases} of {total}',
    previous: 'Previous case',
    next: 'Next case',
    hallLabel: 'Display cases',
    close: 'Close',
    certificate: 'Certificate',
    pagesLabel: 'Images of this award',
  },
  github: {
    heading: 'A year of commits, in the stands',
    intro:
      'Each lit block of seats is a day I committed to a public project. Hover or tap to see the day.',
    standsAlt: 'Stadium seats lit by days with commits, brighter for busier days',
    daysLabel: 'Days with commits. Use the left and right arrow keys to move from day to day.',
    tooltip: {
      none: 'No commits on {date}',
      one: '1 commit on {date}',
      many: '{count} commits on {date}',
    },
  },
  about: {
    heading: 'When something hooks me, I go all the way in',
    text: 'I study Computer Science and Engineering at Tec de Monterrey, class of 2028. Away from the keyboard I train flag football, lift, and plan my Sundays around the 49ers.',
    photo: {
      src: me,
      alt: 'Guillermo in a navy suit with a blue graduation stole',
      width: 975,
      height: 1300,
    },
    email: 'guillermo.delatorreisunza@gmail.com',
    // Shown only once src/assets/material/resume.pdf is added
    resume: 'Resume',
    links: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/guillermo-de-la-torre-isunza' },
      { label: 'GitHub', href: 'https://github.com/Guillermo-dlti' },
    ],
  },
  // Not in the prototype: new copy for Guillermo to check.
  notFound: {
    title: 'Page not found',
    // The first kick misses, the next one is good, and so on
    wide: { heading: 'Wide right', text: 'Page not found. This address missed the uprights.' },
    good: { heading: 'It’s good!', text: 'Nice kick. The page is still not here, though.' },
    again: 'Kick again',
    back: { label: 'Back to the stadium', href: '/' },
  },
}
