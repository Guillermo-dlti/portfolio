// What each page's HTML says before any script runs: built by `vite build --ssr` and read by
// scripts/prerender.mjs, which writes one HTML file per page with its own title and link preview.
import { projects } from './content/projects'
import { scenes } from './content/scenes'
import { site } from './content/site'
import { shown } from './lib/material'

export interface PageHead {
  /** Address of the page, such as /projects/routing */
  path: string
  title: string
  description: string
  /** Link preview image in public/og */
  image: string
  /** Source file of the page's code, as Vite's manifest names it */
  module: string
  /** Largest image in the first screen, loaded first */
  lcp?: string
}

const titled = (title?: string) => (title ? `${title} · ${site.name}` : site.name)

export const siteUrl = site.url

export const pages: PageHead[] = [
  {
    path: '/',
    title: titled(),
    description: site.description,
    image: '/og/home.jpg',
    module: 'src/pages/HomePage.tsx',
    lcp: scenes.home.src,
  },
  ...projects.map((p) => {
    const main = shown(p.main)
    return {
      path: `/projects/${p.id}`,
      title: titled(p.name),
      description: p.line,
      image: `/og/${p.id}.jpg`,
      module: 'src/pages/ProjectPage.tsx',
      lcp: main?.kind === 'image' ? main.src : main?.poster,
    }
  }),
]

/** Served for any address that does not exist, with a real 404 status */
export const notFound: PageHead = {
  path: '/404',
  title: titled(site.notFound.title),
  description: site.description,
  image: '/og/home.jpg',
  module: 'src/pages/NotFoundPage.tsx',
}
