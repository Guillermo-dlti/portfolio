import type { SkillIcon } from './skillIcons'

/** Shapes for everything in src/content. Components read these and hold no copy of their own. */

export interface Image {
  /** URL imported from src/assets, or a path under /scenes */
  src: string
  alt: string
  /**
   * Intrinsic size, so the layout holds its shape before the image arrives.
   * Left out only for files from src/assets/material, whose frame holds the shape.
   */
  width?: number
  height?: number
}

/**
 * An image already in the site, or a file expected in src/assets/material.
 * Until that file is added, nothing is shown in its place.
 */
export type Media =
  | ({ kind: 'image'; caption?: string } & Image)
  | {
      kind: 'material'
      /** Path inside src/assets/material without extension, such as "voluntapp/main" */
      file: string
      alt: string
      caption?: string
    }

/** What a media item shows once its file is there: an image, or a video with a still image while it loads. */
export type Shown =
  | ({ kind: 'image'; caption?: string } & Image)
  | ({ kind: 'video'; poster: string; caption?: string } & Image)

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
  /** Names its file in src/assets/material/awards, such as "english" for english.webp */
  id: string
  name: string
  by: string
  text: string
  /** Without an image the case holds a card with the award's name */
  image?: Image
  /** Larger version for the viewer */
  large?: Image
  /** Other images of the same award, to look through in the viewer */
  more?: { label: string; image?: Image }[]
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

/** Frames of a scene that plays with the scroll, rendered by blender/seq.py and blender/walk.py */
export interface Flight {
  /** Every frame, in order */
  frames: string[]
  /** Size of each frame */
  width: number
  height: number
}

/** A rendered scene, always with its size */
export type SceneImage = Required<Image>

export interface Scenes {
  home: SceneImage
  tunnel: SceneImage
  /** The walk through that tunnel and out to the field, where the flight starts */
  walk: Flight
  mirror: SceneImage
  /** The flight to the Smart Mirror and its assembly. It ends on `mirror`. */
  flight: Flight
  screen: SceneImage
  /** Top left and bottom right corners of the big screen inside the screen image */
  screenArea: readonly [Point, Point]
  hall: SceneImage
  /** The stands with every seat off. Seats for days with commits are drawn over it. */
  stands: SceneImage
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
  /** Public address of the site, for link previews. No trailing slash. */
  url: string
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
    previous: string
    next: string
    pause: string
    play: string
  }
  projectPage: {
    /** Name of the bar with back and next */
    navLabel: string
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
    introTouch: string
    /** Which cases are in view: {cases} and {total} are filled in */
    inView: string
    previous: string
    next: string
    hallLabel: string
    close: string
    /** Label of the main image when an award has several */
    certificate: string
    pagesLabel: string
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
    email: string
    /** Label of the button that opens the resume PDF */
    resume: string
    links: Link[]
  }
  skills: {
    heading: string
    /** What to do in the lockers, with a mouse and by touch */
    find: string
    findTouch: string
    /** What to do at the board, with a mouse and by touch */
    pick: string
    pickTouch: string
    showAll: string
    back: string
    /** {found} and {total} are filled in */
    count: string
    usedIn: string
    and: string
  }
  notFound: { title: string; wide: Words; good: Words; again: string; back: Link }
}

interface Words {
  heading: string
  text: string
}

/**
 * One moment of the ball's flight: center x and y and size of the ball as shares of the scene,
 * then meters past the posts (negative before them).
 */
export type KickPoint = readonly [x: number, y: number, size: number, past: number]

/** A view of the posts, with the path of a miss and of a good kick projected on it */
export interface Kick {
  src: string
  wide: readonly KickPoint[]
  good: readonly KickPoint[]
}

/** A skill on the board */
export interface Skill {
  name: string
  icon: SkillIcon
  /** Where it was used: project ids, or `experience` for the internship */
  used?: string[]
  /** For the ones with no single project behind them */
  note?: string
}

export interface SkillGroup {
  name: string
  skills: Skill[]
}
