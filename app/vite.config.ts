import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'

// The game plus the website pages that sit beside it (founding offer and policies).
const PAGES = ['founders', 'terms', 'privacy', 'refunds', 'delivery', 'contact']
// Pages that only the Pro edition has: the public certificate check page, and the page shown
// to anyone who opens the Pro address without a founder's private link.
const PRO_PAGES = ['verify', 'locked']

// Relative base so the build works on GitHub Pages under /Audit-Trail/ and anywhere else.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  const pages = env.VITE_EDITION === 'pro' ? [...PAGES, ...PRO_PAGES] : PAGES

  // Safety net: never publish the offer pages with placeholder contact or checkout details.
  // CI is set by GitHub Actions, so local builds still work while the values are being filled in.
  const unfilled = Object.entries(env).filter(([, v]) => v.startsWith('REPLACE_WITH')).map(([k]) => k)
  if (process.env.CI && unfilled.length) {
    throw new Error(`Fill in ${unfilled.join(', ')} in app/.env before deploying.`)
  }

  return {
    base: './',
    plugins: [react()],
    build: {
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          ...Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, p, 'index.html')])),
        },
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three') || id.includes('@react-three') || id.includes('postprocessing')) return 'three'
          },
        },
      },
    },
  }
})
