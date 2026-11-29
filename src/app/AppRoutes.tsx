import type { Location } from 'react-router-dom'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PhotoModal } from '../features/photo-detail/components/PhotoModal/PhotoModal'
import { PhotoSearchPage } from '../features/photo-search/PhotoSearchPage'

// The "routed modal" pattern (see docs/wireframe-spec.md and inspiration.md):
//
// When a photo is opened *from inside the grid*, the link that opens it passes
// along the current location as `state.backgroundLocation`. That lets us
// render two route trees at once: the grid, exactly as it was, underneath —
// and the modal on top — while the URL still changes to /photos/:photoId
// (shareable, and the back button closes the modal instead of leaving the page).
//
// A direct visit or a page refresh on /photos/:photoId has no background
// state to fall back on — PhotoModal itself reads that absence
// (location.state.query is undefined) and falls back to fetching that one
// photo standalone instead of reusing a search result list, rendering as a
// normal full page rather than an overlay (see PhotoModal.tsx).
export function AppRoutes() {
  const location = useLocation()
  const state = location.state as { backgroundLocation?: Location } | null
  const backgroundLocation = state?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation ?? location}>
        <Route path="/" element={<PhotoSearchPage />} />
        <Route path="/photos/:photoId" element={<PhotoModal />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route path="/photos/:photoId" element={<PhotoModal />} />
        </Routes>
      )}
    </>
  )
}
