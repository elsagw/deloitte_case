import { useEffect, useState } from 'react'

// Tracks whether the visitor has clicked anywhere on the page yet. Used to
// gate hover-only UI (PhotoCard's caption) so it doesn't appear for a cursor
// that merely happens to be resting over the page before anyone has
// actually started using the site. Called once, high up (PhotoSearchPage),
// and passed down — not once per card, which would mean one document-level
// listener per visible photo instead of one for the whole page.
export function useHasInteracted(): boolean {
  const [hasInteracted, setHasInteracted] = useState(false)

  useEffect(() => {
    if (hasInteracted) return

    function handleFirstClick() {
      setHasInteracted(true)
    }

    document.addEventListener('click', handleFirstClick, { once: true })
    return () => document.removeEventListener('click', handleFirstClick)
  }, [hasInteracted])

  return hasInteracted
}
