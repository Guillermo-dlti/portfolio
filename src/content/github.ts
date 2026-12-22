import file from './github.json'
import { scenes } from './scenes'
import type { GitHubFile, GitHubSnapshot, Repo } from './types'

// github.json is saved once a day by .github/workflows/github-snapshot.yml. Do not edit it by hand.
const data = file as GitHubFile

// Shorter descriptions than the ones on GitHub, in this order. A repository missing here keeps its own.
const known: Repo[] = [
  { name: 'finance-tracker', description: 'Finance tracker', language: 'TypeScript' },
  { name: 'geospatial-route-planning-optimization', description: 'Routing on the Los Angeles map', language: 'Python' },
  { name: 'investment-research-assistant', description: 'Answers from SEC filings', language: 'C++ and Python' },
  { name: 'voluntapp', description: 'Volunteer management', language: 'TypeScript' },
  { name: 'DataStructures_And_Algorithms', description: 'Structures and algorithms from scratch', language: 'C++' },
  { name: 'Smart-Mirror', description: 'A mirror that recognizes its user', language: 'TypeScript and Python' },
]

const rank = (name: string) => {
  const i = known.findIndex((k) => k.name === name)
  return i < 0 ? known.length : i
}

const DAY = 86_400_000
const [y, m, d] = data.start.split('-').map(Number)
const first = Date.UTC(y, m - 1, d)
const now = new Date()
// Days up to today, in the visitor's calendar, and never more than there are seats
const today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - first) / DAY)
const length = Math.min(scenes.days.length, today + 1)

export const github: GitHubSnapshot = {
  start: data.start,
  profile: 'https://github.com/Guillermo-dlti',
  counts: Array.from({ length }, (_, i) => data.days[new Date(first + i * DAY).toISOString().slice(0, 10)] ?? 0),
  repos: data.repos
    .map((r) => {
      const k = known.find((x) => x.name === r.name)
      return k ?? { ...r, description: r.description.replace(/\.$/, '') }
    })
    .sort((a, b) => rank(a.name) - rank(b.name)),
}
