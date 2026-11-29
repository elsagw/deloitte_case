import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { UnsplashPhoto } from '../../api/types'
import { registerDownload } from '../../api/unsplashClient'
import styles from './PhotoCard.module.css'

interface PhotoCardProps {
  photo: UnsplashPhoto
  width: number
  hasInteracted: boolean
  // The search query this photo was rendered under — passed through to the
  // modal via router state, so it can reuse the exact same cached result
  // list for its prev/next navigation (see usePhotoSearch.ts) instead of
  // introducing a separate shared store.
  query: string
}

// How long the cursor has to rest on a card before the caption appears —
// deliberately not instant, so it reads as "you're inspecting this photo",
// not a flash of text on every pass of the mouse.
const CAPTION_DWELL_MS = 2500

// The hover-state bundle from inspiration.md: cursor becomes "zoom-in"
// immediately (plain CSS), the shadowed overlay and download button fade in
// immediately (plain CSS) — but the caption itself only appears after a
// dwell delay, and only once the visitor has actually clicked somewhere on
// the page at least once (hasInteracted), so it never surprises someone
// whose cursor is merely resting over the page before they've engaged with it.
export function PhotoCard({ photo, width, hasInteracted, query }: PhotoCardProps) {
  const location = useLocation()
  const cardRef = useRef<HTMLDivElement>(null)
  const dwellTimerRef = useRef<number | null>(null)
  const [showCaption, setShowCaption] = useState(false)
  const caption = photo.alt_description ?? photo.description ?? 'Untitled photo'
  const height = Math.round((width * photo.height) / photo.width)

  // Clears any pending dwell timer if the card is removed mid-hover (e.g.
  // scrolled out of the virtualized grid and recycled).
  useEffect(() => {
    return () => {
      if (dwellTimerRef.current !== null) clearTimeout(dwellTimerRef.current)
    }
  }, [])

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    // Written directly to the DOM node, not through React state — this
    // fires on every pixel of mouse movement, and re-rendering the whole
    // card that often would be wasted work for a purely visual effect.
    cardRef.current?.style.setProperty('--x', `${event.clientX - rect.left}px`)
    cardRef.current?.style.setProperty('--y', `${event.clientY - rect.top}px`)
  }

  function handleMouseEnter() {
    if (!hasInteracted) return
    dwellTimerRef.current = window.setTimeout(() => setShowCaption(true), CAPTION_DWELL_MS)
  }

  function handleMouseLeave() {
    if (dwellTimerRef.current !== null) {
      clearTimeout(dwellTimerRef.current)
      dwellTimerRef.current = null
    }
    setShowCaption(false)
  }

  function handleDownload(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    registerDownload(photo.links.download_location)
    window.open(photo.urls.full, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      ref={cardRef}
      className={styles.card}
      style={{ width, height }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Clipped to the photo's own rectangle (sharp corners, no overflow) */}
      <div className={styles.clip}>
        <Link
          to={`/photos/${photo.id}`}
          state={{ backgroundLocation: location, query }}
          className={styles.link}
          aria-label={caption}
        >
          <img
            src={photo.urls.small}
            alt={caption}
            width={width}
            height={height}
            loading="lazy"
            className={styles.image}
          />
        </Link>

        <span className={styles.overlay} />

        <button
          type="button"
          className={styles.download}
          onClick={handleDownload}
          aria-label={`Download photo by ${photo.user.name}`}
        >
          <svg className={styles.downloadIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3v12m0 0-4-4m4 4 4-4M5 19h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Outside .clip on purpose — must be able to render past the photo's
          own edges when the cursor is near the top, which overflow: hidden
          on .clip would otherwise cut off. */}
      {showCaption && <span className={styles.caption}>{caption}</span>}
    </div>
  )
}
