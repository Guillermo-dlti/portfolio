import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Read by scripts/prerender.mjs to preload each page's code, then removed
    manifest: true,
    // A PDF stays a file even when small: browsers do not open a PDF from a data: URL
    assetsInlineLimit: (file) => (file.endsWith('.pdf') ? false : undefined),
  },
})
