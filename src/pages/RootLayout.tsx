import { Outlet, ScrollRestoration } from 'react-router'

/** Shared shell. ScrollRestoration starts new pages at the top and follows #hash links. */
export function RootLayout() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}
