import { createBrowserRouter } from 'react-router'
import { RootLayout } from './pages/RootLayout'

// Each page loads its own code: project pages skip the scenes and GSAP that only the home uses.
// scripts/prerender.mjs preloads the right chunk in each page's HTML, so this adds no wait.
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', lazy: () => import('./pages/HomePage').then((m) => ({ Component: m.HomePage })) },
      {
        path: '/projects/:id',
        lazy: () => import('./pages/ProjectPage').then((m) => ({ Component: m.ProjectPage })),
      },
      { path: '*', lazy: () => import('./pages/NotFoundPage').then((m) => ({ Component: m.NotFoundPage })) },
    ],
  },
])
