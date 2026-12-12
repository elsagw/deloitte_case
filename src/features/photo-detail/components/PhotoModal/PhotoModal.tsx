import { useEffect, useEffectEvent, useRef } from 'react'
import type { Location } from 'react-router-dom'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ErrorState } from '../../../../shared/components/ErrorState/ErrorState'
import { DownloadIcon } from '../../../../shared/components/DownloadIcon/DownloadIcon'
import { Skeleton } from '../../../../shared/components/Skeleton/Skeleton'
import type { UnsplashPhoto } from '../../../photo-search/api/types'
import { UnsplashApiError, downloadPhoto, withUnsplashReferral } from '../../../photo-search/api/unsplashClient'
import { usePhotoSearch } from '../../../photo-search/api/usePhotoSearch'
import { usePhoto } from '../../api/usePhoto'
import styles from './PhotoModal.module.css'

interface ModalLocationState {
  backgroundLocation?: Location
  /**
   * The query the photo was opened under ('' = trending feed).
   * Undefined = direct link, so there's no list to step through.
   */
  query?: string
}

export function PhotoModal() {
  const { photoId = '' } = useParams<{ photoId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const state = (location.state as ModalLocationState | null) ?? {}
  const hasBackground = Boolean(state.backgroundLocation)
  const hasListContext = state.query !== undefined

  // Same query key as the grid, so this reads the grid's cache:
  // prev/next works without a new request.
  const listQuery = usePhotoSearch(state.query ?? '', { enabled: hasListContext })
  const photosInList = hasListContext ? (listQuery.data?.pages.flatMap((page) => page.results) ?? []) : []
  const indexInList = photosInList.findIndex((item) => item.id === photoId)
  const photoFromList = indexInList >= 0 ? photosInList[indexInList] : undefined

  // Fetch the photo on its own when there's no list (a direct link or a
  // reload), or when it isn't in the list (e.g. the list failed to load).
  const isListDone = hasListContext && !listQuery.isPending
  const needsSinglePhoto = !hasListContext || (isListDone && !photoFromList)
  const singlePhotoQuery = usePhoto(photoId, { enabled: needsSinglePhoto })

  const photo: UnsplashPhoto | undefined = photoFromList ?? singlePhotoQuery.data
  const prevPhoto = indexInList > 0 ? photosInList[indexInList - 1] : undefined
  const nextPhoto =
    indexInList >= 0 && indexInList < photosInList.length - 1 ? photosInList[indexInList + 1] : undefined

  const isLoading = (hasListContext && listQuery.isLoading) || (needsSinglePhoto && singlePhotoQuery.isLoading)
  const loadError = needsSinglePhoto ? singlePhotoQuery.error : null
  const errorKind = loadError instanceof UnsplashApiError ? loadError.kind : 'unknown'

  function handleClose() {
    // Only go back if we came from the grid. After a direct link, Back could leave the site.
    if (hasBackground) navigate(-1)
    else navigate('/')
  }

  function goTo(target: UnsplashPhoto) {
    // replace: Back returns to the grid, not through every photo viewed.
    navigate(`/photos/${target.id}`, { replace: true, state })
  }

  function handleDownload() {
    if (!photo) return
    downloadPhoto(photo)
  }

  // Esc closes, arrow keys step through the list.
  // useEffectEvent always sees the latest values without being an effect
  // dependency, so the listener is added once, not on every step.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') handleClose()
    else if (event.key === 'ArrowRight' && nextPhoto) goTo(nextPhoto)
    else if (event.key === 'ArrowLeft' && prevPhoto) goTo(prevPhoto)
  })

  useEffect(() => {
    // An Effect Event should only be called inside an effect, not passed on.
    function handleKeyDown(event: KeyboardEvent) {
      onKeyDown(event)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Move focus into the modal. No full focus trap (docs/limitations.md).
  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  return (
    <div className={styles.backdrop} onClick={handleClose}>
      {prevPhoto && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowLeft}`}
          aria-label="Previous photo"
          onClick={(event) => {
            event.stopPropagation()
            goTo(prevPhoto)
          }}
        >
          <ChevronIcon direction="left" />
        </button>
      )}

      <div
        className={styles.surface}
        role="dialog"
        aria-modal="true"
        aria-label={photo?.alt_description ?? photo?.description ?? 'Photo'}
        onClick={(event) => event.stopPropagation()}
      >
        {/* The header always renders (not only once the photo has loaded) —
            the close button lives here, and must be reachable while loading
            or on error too. On desktop the close button is position: fixed
            out in the dark surround; on mobile it sits in the header's own
            flow as a "back" arrow (see PhotoModal.module.css). */}
        <div className={styles.header}>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={(event) => {
              event.stopPropagation()
              handleClose()
            }}
          >
            {/* Both icons are always in the DOM; CSS shows exactly one per
                screen size — ✕ on desktop, ← on mobile, same button. */}
            <svg className={styles.closeIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <ChevronIcon direction="left" className={styles.backIcon} />
          </button>

          {photo && (
            <>
              {/* "Photo by X on Unsplash", both linked: the credit Unsplash's
                  API guidelines ask for. */}
              <p className={styles.credit}>
                Photo by{' '}
                <a
                  href={withUnsplashReferral(photo.user.links.html)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.photographer}
                >
                  {photo.user.name}
                </a>{' '}
                on{' '}
                <a
                  href={withUnsplashReferral()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.unsplashLink}
                >
                  Unsplash
                </a>
              </p>
              {/* Text on desktop, the grid's download icon on mobile (CSS
                  picks one). aria-label keeps the accessible name "Download"
                  either way, also when the text is hidden. */}
              <button
                type="button"
                className={styles.downloadButton}
                aria-label="Download"
                onClick={handleDownload}
              >
                <span className={styles.downloadLabel}>Download</span>
                <DownloadIcon className={styles.downloadIcon} />
              </button>
            </>
          )}
        </div>

        {isLoading && (
          <div className={styles.loadingBox}>
            <Skeleton count={1} />
          </div>
        )}

        {!isLoading && loadError && (
          <ErrorState kind={errorKind} onRetry={() => singlePhotoQuery.refetch()} />
        )}

        {photo && (
          <div className={styles.imageWrapper}>
            <img
              src={photo.urls.regular}
              alt={photo.alt_description ?? photo.description ?? ''}
              className={styles.image}
            />
          </div>
        )}
      </div>

      {nextPhoto && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowRight}`}
          aria-label="Next photo"
          onClick={(event) => {
            event.stopPropagation()
            goTo(nextPhoto)
          }}
        >
          <ChevronIcon direction="right" />
        </button>
      )}
    </div>
  )
}

function ChevronIcon({ direction, className }: { direction: 'left' | 'right'; className?: string }) {
  const d = direction === 'left' ? 'M15 5 L7 12 L15 19' : 'M9 5 L17 12 L9 19'
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
