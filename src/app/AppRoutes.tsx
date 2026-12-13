import type { Location } from 'react-router-dom'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PhotoModal } from '../features/photo-detail/components/PhotoModal/PhotoModal'
import { PhotoSearchPage } from '../features/photo-search/PhotoSearchPage'

/**
 * Routed modal (docs/tech-decisions.md). Opened from the grid, the link passes
 * the current location as `state.backgroundLocation`, so the grid stays
 * rendered underneath while the URL changes to /photos/:photoId (shareable,
 * and Back closes the modal). A direct link has no background, so only the
 * modal renders and PhotoModal fetches the photo on its own.
 */
export function AppRoutes() {
  const location = useLocation()
  const state = location.state as { backgroundLocation?: Location } | null
  const backgroundLocation = state?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation ?? location}>
        <Route path="/" element={<PhotoSearchPage />} />
        <Route path="/photos/:photoId" element={<PhotoModal />} />
        {/* An unknown URL goes to the start page instead of a blank page. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route path="/photos/:photoId" element={<PhotoModal />} />
        </Routes>
      )}
    </>
  )
}
