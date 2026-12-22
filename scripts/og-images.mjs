// Takes the link preview images in public/og/ from the built site itself, at 1200 x 630:
// the home's first screen, and the big screen showing each project.
// Run it again after a project's main image changes:
//
//   npm run build && npx vite preview --port 4173      (in another terminal)
//   npm i --no-save playwright && node scripts/og-images.mjs
//
// It uses the installed Google Chrome. Project ids come from the prerendered pages in dist/.

import { readdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const BASE = process.argv[2] ?? 'http://localhost:4173'
const OUT = new URL('../public/og/', import.meta.url)
const ids = await readdir(new URL('../dist/projects/', import.meta.url))

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
// Only the scene: no header, no project picker
const quiet = 'header, .skip { display: none !important } #screen > div:last-child { display: none !important }'

async function shoot(url, name, section) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: quiet })
  if (section) await page.evaluate((s) => document.querySelector(s).scrollIntoView({ behavior: 'instant' }), section)
  // Wait for the images in view; lazy ones further down never load here
  await page.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((i) => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0)
        .map((i) => i.decode().catch(() => {})),
    ),
  )
  await page.waitForTimeout(500)
  await page.screenshot({ path: new URL(`${name}.jpg`, OUT).pathname, type: 'jpeg', quality: 82 })
  console.log(`public/og/${name}.jpg`)
}

await shoot('/', 'home')
for (const id of ids) await shoot(`/?project=${id}`, id, '#screen')
await browser.close()
