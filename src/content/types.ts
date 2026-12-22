/** Shapes for everything in src/content. Components read these and hold no copy of their own. */

export interface Image {
  /** URL imported from src/assets, or a path under /scenes */
  src: string
  alt: string
  /** Intrinsic size, so the layout holds its shape before the image arrives */
  width: number
  height: number
}

/** A real image, or a framed "to add" space while the material is missing. */
export type Media =
  | ({ kind: 'image'; caption?: string } & Image)
  | { kind: 'toAdd'; label: string; caption?: string }

export interface Link {
  label: string
  href: string
}

export interface Project {
  /** URL slug: /projects/<id> */
  id: string
  name: string
  /** One line shown under the big screen */
  line: string
  what: string
  result: string
  /** "What I did" */
  mine: string
  /** "Built with", shown joined by commas */
  tech: string[]
  /** "How it works", in order */
  how: string[]
  main: Media
  /** Repository link. Without one there is no "View code" button. */
  code?: string
  gallery: Media[]
}

export interface Award {
  name: string
  by: string
  text: string
  /** Without an image the case shows "Certificate to add" */
  image?: Image
  /** Larger version for the viewer */
  large?: Image
}

export interface CaseRow {
  label: string
  text: string
}

export interface ExperienceCase {
  title: string
  /** Steps drawn as a line above the case */
  flow?: string[]
  rows: CaseRow[]
}

export interface Experience {
  role: string
  summary: string
  stat: { value: string; label: string }
  cases: ExperienceCase[]
  also: { title: string; text: string }[]
}

export interface Repo {
  name: string
  description: string
  language: string
}

/** What scripts/github-snapshot.mjs saves to github.json once a day. */
export interface GitHubFile {
  /** ISO date of the Sunday that opens the oldest week */
  start: string
  /** Commits to public repositories, by ISO date. Days without commits are left out. */
  days: Record<string, number>
  /** Public repositories with the "portfolio" topic, most recently pushed first */
  repos: Repo[]
}

export interface GitHubSnapshot {
  /** ISO date of the first entry in counts */
  start: string
  /** Commits per day, oldest first, through today. Later seats belong to days still to come. */
  counts: number[]
  repos: Repo[]
  /** Base URL that repository names are appended to */
  profile: string
}

/** A point as fractions of an image, measured from its bottom left corner. */
export type Point = readonly [x: number, y: number]

/** Frames of a scene that plays with the scroll, rendered by blender/seq.py */
export interface Flight {
  /** Every frame, in order */
  frames: string[]
  /** Size of each frame */
  width: number
  height: number
  /** From this frame on the mirror assembles: frames switch instead of blending */
  assembly: number
}

export interface Scenes {
  home: Image
  tunnel: Image
  /** The same tunnel closer to the field, revealed as the walk goes on */
  tunnelFar: Image
  mirror: Image
  /** The flight to the Smart Mirror and its assembly. It ends on `mirror`. */
  flight: Flight
  screen: Image
  /** Top left and bottom right corners of the big screen inside the screen image */
  screenArea: readonly [Point, Point]
  hall: Image
  /** The stands with every seat off. Seats for days with commits are drawn over it. */
  stands: Image
  /**
   * Center of each day's block of seats, matching GitHubSnapshot.counts:
   * week after week from the oldest, each week from Sunday at the top row to Saturday at the bottom.
   */
  days: readonly Point[]
  /** Days in each week of `days` */
  weekDays: number
}

export interface Site {
  name: string
  /** The name as it breaks over lines in the home heading */
  nameLines: string[]
  description: string
  skipLink: string
  nav: { id: string; label: string }[]
  navLabel: string
  home: { intro: string; primary: Link; secondary: Link }
  projects: {
    featuredId: string
    featuredText: string
    /** Project selected on the big screen when none is asked for */
    defaultId: string
    openProject: string
    allProjects: string
    viewCode: string
    screenLabel: string
    pickerLabel: string
    /** Prefix for the big screen's accessible name: "Open Smart Mirror" */
    openPrefix: string
  }
  projectPage: {
    back: string
    next: string
    /** Shown instead of back and next on phones; the full text stays the link's name */
    backShort: string
    nextShort: string
    mine: string
    tech: string
    how: string
  }
  awards: {
    heading: string
    intro: string
    previous: string
    next: string
    hallLabel: string
    toAdd: string
    close: string
  }
  github: {
    heading: string
    intro: string
    standsAlt: string
    /** Name of the stands for keyboard and screen reader users */
    daysLabel: string
    /** Tooltip templates. {count} and {date} are filled in. */
    tooltip: { none: string; one: string; many: string }
  }
  about: {
    heading: string
    text: string
    photo: Image
    skills: { label: string; items: string }[]
    email: string
    links: Link[]
  }
  toAdd: string
  notFound: { title: string; text: string; back: Link }
}
