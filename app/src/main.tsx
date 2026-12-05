import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/big-shoulders-display/700'
import '@fontsource/big-shoulders-display/800'
import '@fontsource/big-shoulders-display/900'
import '@fontsource/atkinson-hyperlegible-next/400.css'
import '@fontsource/atkinson-hyperlegible-next/700.css'
import '@fontsource/kalam/400.css'
import '@fontsource/kalam/700.css'
import './index.css'
import App from './App'

// The Pro edition gets its own gold finish (see .edition-pro in index.css)
if (import.meta.env.VITE_EDITION === 'pro') document.documentElement.classList.add('edition-pro')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Development only: lets local playtest scripts drive the game state. Removed from production builds.
if (import.meta.env.DEV) {
  void import('./state/store').then(({ useGame }) => { (window as unknown as { __game: typeof useGame }).__game = useGame })
}
