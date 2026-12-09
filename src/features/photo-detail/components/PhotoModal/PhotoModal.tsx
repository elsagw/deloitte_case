import { useEffect, useEffectEvent, useRef } from 'react'
import type { Location } from 'react-router-dom'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { EmptyState } from '../../../../shared/components/EmptyState/EmptyState'
import { ErrorState } from '../../../../shared/components/ErrorState/ErrorState'
import { DownloadIcon } from '../../../../shared/components/DownloadIcon/DownloadIcon'
import { Skeleton } from '../../../../shared/components/Skeleton/Skeleton'
import type { UnsplashPhoto } from '../../../photo-search/api/types'
import { UnsplashApiError, downloadPhoto } from '../../../photo-search/api/unsplashClient'
import { usePhotoSearch } from '../../../photo-search/api/usePhotoSearch'
import { usePhoto } from '../../api/usePhoto'
import styles from './PhotoModal.module.css'

interface ModalLocationState {
  backgroundLocation?: Location
  // The search query this photo was opened under (an empty string means
  // "the trending feed", not "no context" — see PhotoCard.tsx). Undefined
  // means there IS no context: a direct/pasted link to /photos/:id.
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

  // Reuses the exact same cache the grid is already showing (same query,
  // same query key in usePhotoSearch) — this is how prev/next works, and why
  // opening the modal from the grid never triggers a second network request.
  const listQuery = usePhotoSearch(state.query ?? '', { enabled: hasListContext })
  const photosInList = hasListContext ? (listQuery.data?.pages.flatMap((page) => page.results) ?? []) : []
  const indexInList = photosInList.findIndex((item) => item.id === photoId)
  const photoFromList = indexInList >= 0 ? photosInList[indexInList] : undefined

  // Only used for a direct link, where there's no list to find the photo in.
  const singlePhotoQuery = usePhoto(photoId, { enabled: !hasListContext })

  const photo: UnsplashPhoto | undefined = photoFromList ?? singlePhotoQuery.data
  const prevPhoto = indexInList > 0 ? photosInList[indexInList - 1] : undefined
  const nextPhoto =
    indexInList >= 0 && indexInList < photosInList.length - 1 ? photosInList[indexInList + 1] : undefined

  const isLoading = hasListContext ? listQuery.isLoading : singlePhotoQuery.isLoading
  const loadError = !hasListContext ? singlePhotoQuery.error : null
  const errorKind = loadError instanceof UnsplashApiError ? loadError.kind : 'unknown'

  function handleClose() {
    // `navigate(-1)` only when we know we got here from the grid (a real
    // background to go back to) — for a direct link there's no guarantee
    // history has anywhere useful to go back to.
    if (hasBackground) navigate(-1)
    else navigate('/')
  }

  function goTo(target: UnsplashPhoto) {
    // `replace: true` so pressing the arrow keys repeatedly doesn't pile up
    // a history entry per photo — the back button should return straight to
    // the grid, not step back through every photo visited along the way.
    navigate(`/photos/${target.id}`, { replace: true, state })
  }

  function handleDownload() {
    if (!photo) return
    downloadPhoto(photo)
  }

  // Esc closes, arrow keys step through the list (when one exists).
  //
  // useEffectEvent: the key handler always sees the *latest* nextPhoto,
  // prevPhoto and handleClose, without being a dependency of the effect
  // below. So the window listener is added once when the modal opens and
  // removed when it closes — not torn down and re-added on every step — and
  // the dependency list stays honest (no lint rule switched off).
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') handleClose()
    else if (event.key === 'ArrowRight' && nextPhoto) goTo(nextPhoto)
    else if (event.key === 'ArrowLeft' && prevPhoto) goTo(prevPhoto)
  })

  useEffect(() => {
    // Wrapped rather than passing onKeyDown itself: an Effect Event is meant
    // to be called from inside an effect, not handed to other code.
    function handleKeyDown(event: KeyboardEvent) {
      onKeyDown(event)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Moves focus into the modal on open — a basic, not a complete, a11y pass
  // (no full focus trap; see docs/limitations.md).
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
              <a
                href={photo.user.links.html}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.photographer}
              >
                {photo.user.name}
              </a>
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

        {!isLoading && !loadError && !photo && <EmptyState query={photoId} />}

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
