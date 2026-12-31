// Writes one HTML file per page after `vite build`, so each page has its own title, description
// and link preview image, and starts loading its own code and largest image right away.
// The page content is still drawn by the app in the browser. Reads the page list from
// src/pages.ts, built for Node into node_modules/.prerender by `vite build --ssr`.
// The same list makes sitemap.xml, and robots.txt points to it.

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

const address = (page) => `${siteUrl}${page.path}`

function render(page) {
  const url = address(page)
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    // Proves to Google Search Console that the site is Guillermo's. Public on purpose; keep it, or the site loses its verification
    page.path === '/' &&
      `<meta name="google-site-verification" content="yOZz6cLx4429AxsW7PvneyOad-wsg0Nf-TK4FkLbT9I" />`,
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

// `pages` does not include the not found page, so the sitemap leaves it out
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((page) => `  <url><loc>${escape(address(page))}</loc></url>`),
  '</urlset>',
  '',
].join('\n')
await writeFile(new URL('sitemap.xml', dist), sitemap)
await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
console.log('prerender: sitemap.xml, robots.txt')

// The manifest is only for this script: it is not published
await rm(new URL('.vite', dist), { recursive: true })
