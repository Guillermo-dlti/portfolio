// Saves a year of public commits and the portfolio repositories to src/content/github.json.
// Run by .github/workflows/github-snapshot.yml with the workflow's own GITHUB_TOKEN.
//
//   node scripts/github-snapshot.mjs          writes the file if anything changed
//   node scripts/github-snapshot.mjs --check  fetches and prints a summary, writes nothing
//
// If GitHub fails or answers with nothing, the previous file is kept and the script exits with an error.

import { readFile, writeFile } from 'node:fs/promises'

const LOGIN = 'Guillermo-dlti'
const TOPIC = 'portfolio'
const FILE = new URL('../src/content/github.json', import.meta.url)
// The stands hold 53 weeks of seats, Sunday to Saturday, the newest week on the right.
const WEEKS = 53
const DAY = 86_400_000

const token = process.env.GITHUB_TOKEN
if (!token) fail('GITHUB_TOKEN is not set')
const check = process.argv.includes('--check')

const iso = (ms) => new Date(ms).toISOString().slice(0, 10)

async function api(path, init = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'portfolio-github-snapshot',
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`)
  return res.json()
}

async function graphql(query, variables) {
  const body = await api('/graphql', { method: 'POST', body: JSON.stringify({ query, variables }) })
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join('; '))
  return body.data
}

// Commits only, to public repositories: what the stands say they show.
// Asked one month at a time, so no repository has more than 100 days to page through.
const COMMITS = `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        commitContributionsByRepository(maxRepositories: 100) {
          repository { isPrivate }
          contributions(first: 100) { nodes { occurredAt commitCount } }
        }
      }
    }
  }`

async function commitsByDay(start, end) {
  const days = {}
  for (let from = start; from < end; from += 31 * DAY) {
    const to = Math.min(from + 31 * DAY, end) - 1000
    const data = await graphql(COMMITS, {
      login: LOGIN,
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
    })
    if (!data?.user) throw new Error(`No user ${LOGIN}`)
    for (const repo of data.user.contributionsCollection.commitContributionsByRepository) {
      if (repo.repository.isPrivate) continue
      for (const { occurredAt, commitCount } of repo.contributions.nodes) {
        // occurredAt is the start of the day in the profile's time zone, e.g. 2026-12-21T08:00:00Z
        const date = occurredAt.slice(0, 10)
        days[date] = (days[date] ?? 0) + commitCount
      }
    }
  }
  return Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)))
}

async function portfolioRepos() {
  const repos = await api(`/users/${LOGIN}/repos?type=owner&sort=pushed&per_page=100`)
  return repos
    .filter((r) => !r.private && r.topics?.includes(TOPIC))
    .map((r) => ({ name: r.name, description: r.description ?? '', language: r.language ?? '' }))
}

function fail(message) {
  console.error(`github-snapshot: ${message}. The previous file is kept.`)
  process.exit(1)
}

try {
  // From the Sunday 52 weeks before this week's Sunday, through today (UTC).
  const now = new Date()
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const start = today - new Date(today).getUTCDay() * DAY - (WEEKS - 1) * 7 * DAY

  const [days, repos] = await Promise.all([commitsByDay(start, today + DAY), portfolioRepos()])
  const total = Object.values(days).reduce((a, b) => a + b, 0)
  if (total === 0) fail('GitHub answered with no commits')
  if (repos.length === 0) fail(`GitHub answered with no public repositories with the "${TOPIC}" topic`)

  const snapshot = { start: iso(start), days, repos }
  const text = `${JSON.stringify(snapshot, null, 2)}\n`
  console.log(
    `github-snapshot: ${total} commits on ${Object.keys(days).length} days since ${snapshot.start}; ` +
      `repositories: ${repos.map((r) => r.name).join(', ') || 'none'}`,
  )
  if (check) process.exit(0)

  const before = await readFile(FILE, 'utf8').catch(() => '')
  if (before === text) console.log('github-snapshot: no changes')
  else {
    await writeFile(FILE, text)
    console.log('github-snapshot: saved src/content/github.json')
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error))
}
