import { useEffect, useState } from 'react'

/**
 * Whether the visitor has clicked anywhere yet. Hides PhotoCard's caption
 * until then. Call it once, high up, so the page has one listener, not one per card.
 */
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
