// Writes one HTML file per page after `vite build`, so each page has its own title, description
// and link preview image, and starts loading its own code and largest image right away.
// The page content is still drawn by the app in the browser. Reads the page list from
// src/pages.ts, built for Node into node_modules/.prerender by `vite build --ssr`.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const { pages, notFound, siteUrl } = await import(new URL('../node_modules/.prerender/pages.js', import.meta.url))
const manifest = JSON.parse(await readFile(new URL('.vite/manifest.json', dist), 'utf8'))
const template = await readFile(new URL('index.html', dist), 'utf8')

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// A page's chunk and every chunk it imports, other than the entry the HTML already loads
function chunks(key, seen = new Set()) {
  const entry = manifest[key]
  if (!entry || entry.isEntry || seen.has(entry.file)) return seen
  seen.add(entry.file)
  for (const k of entry.imports ?? []) chunks(k, seen)
  return seen
}

function render(page) {
  const url = `${siteUrl}${page.path === '/' ? '/' : page.path}`
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    // The not found page stays out of search results
    page.path === '/404' && `<meta name="robots" content="noindex" />`,
    page.path !== '/404' && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escape(pages[0].title)}" />`,
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    page.path !== '/404' && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${siteUrl}${page.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    page.lcp && `<link rel="preload" as="image" href="${page.lcp}" fetchpriority="high" />`,
    ...[...chunks(page.module)].map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`),
  ]
    .filter(Boolean)
    .join('\n    ')
  return template
    .replace(/\s*<title>.*?<\/title>/s, '')
    .replace(/\s*<meta name="description"[^>]*>/s, '')
    .replace('</head>', `  ${head}\n  </head>`)
}

for (const page of pages) {
  const file = new URL(page.path === '/' ? 'index.html' : `.${page.path}/index.html`, dist)
  await mkdir(new URL('.', file), { recursive: true })
  await writeFile(file, render(page))
  console.log(`prerender: ${page.path}`)
}
await writeFile(new URL('404.html', dist), render(notFound))
console.log('prerender: 404.html')

// The manifest is only for this script: it is not published
await rm(new URL('.vite', dist), { recursive: true })
