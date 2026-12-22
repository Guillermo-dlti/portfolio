import { createBrowserRouter } from 'react-router'
import { HomePage } from './pages/HomePage'
import { RootLayout } from './pages/RootLayout'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [{ path: '/', element: <HomePage /> }],
  },
])
