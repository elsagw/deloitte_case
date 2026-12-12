import type { MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { UnsplashPhoto } from '../../api/types'
import { downloadPhoto } from '../../api/unsplashClient'
import styles from './PhotoCard.module.css'
import { DownloadIcon } from '../../../../shared/components/DownloadIcon/DownloadIcon'

interface PhotoCardProps {
  photo: UnsplashPhoto
  width: number
  /** Passed to the modal so it can reuse the same cached list for prev/next. */
  query: string
}

/** Hover shows the overlay and download button (plain CSS). */
export function PhotoCard({ photo, width, query }: PhotoCardProps) {
  const location = useLocation()
  const description = photo.alt_description ?? photo.description ?? 'Untitled photo'
  const height = Math.round((width * photo.height) / photo.width)

  function handleDownload(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    downloadPhoto(photo)
  }

  return (
    <div className={styles.card} style={{ width, height }}>
      {/* Clipped to the photo's own rectangle (sharp corners, no overflow) */}
      <div className={styles.clip}>
        <Link
          to={`/photos/${photo.id}`}
          state={{ backgroundLocation: location, query }}
          className={styles.link}
          aria-label={description}
        >
          <img
            src={photo.urls.small}
            alt={description}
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
    </div>
  )
}
