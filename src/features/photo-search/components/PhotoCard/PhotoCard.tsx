import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { UnsplashPhoto } from '../../api/types'
import { downloadPhoto } from '../../api/unsplashClient'
import styles from './PhotoCard.module.css'
import { DownloadIcon } from '../../../../shared/components/DownloadIcon/DownloadIcon'

interface PhotoCardProps {
  photo: UnsplashPhoto
  width: number
  hasInteracted: boolean
  /** Passed to the modal so it can reuse the same cached list for prev/next. */
  query: string
}

// Not instant, so the caption doesn't flash on every pass of the mouse.
const CAPTION_DWELL_MS = 2500

/**
 * Hover shows the overlay and download button at once. The caption waits
 * for a dwell, and only after the visitor's first click (docs/design.md).
 */
export function PhotoCard({ photo, width, hasInteracted, query }: PhotoCardProps) {
  const location = useLocation()
  const cardRef = useRef<HTMLDivElement>(null)
  const dwellTimerRef = useRef<number | null>(null)
  const [showCaption, setShowCaption] = useState(false)
  const caption = photo.alt_description ?? photo.description ?? 'Untitled photo'
  const height = Math.round((width * photo.height) / photo.width)

  // Clear the timer if the card unmounts mid-hover (the grid is virtualized).
  useEffect(() => {
    return () => {
      if (dwellTimerRef.current !== null) clearTimeout(dwellTimerRef.current)
    }
  }, [])

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    // Set on the DOM node, not in state: this runs on every mouse move.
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
    downloadPhoto(photo)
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
          <DownloadIcon className={styles.downloadIcon} />
        </button>
      </div>

      {/* Outside .clip on purpose — must be able to render past the photo's
          own edges when the cursor is near the top, which overflow: hidden
          on .clip would otherwise cut off. */}
      {showCaption && <span className={styles.caption}>{caption}</span>}
    </div>
  )
}
