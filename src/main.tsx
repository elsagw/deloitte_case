import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App'

// The browser keeps router state (e.g. "opened from the search 'cat'") across a
// reload, but the cache is gone. Clearing it on startup makes a reload behave
// like opening a shared link: just the photo, and closing goes to the start page.
window.history.replaceState(null, '')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
