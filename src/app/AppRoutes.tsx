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
// A direct visit to /photos/:photoId (a pasted or shared link) has no
// background state, so only the first route tree renders: the modal on its
// own, with no grid underneath. It looks the same — the same white surface
// on the dark backdrop — but PhotoModal reads that absence
// (location.state.query is undefined) and fetches that one photo by id
// instead of reusing a search result list, hides prev/next (there is no
// list to step through), and closing goes to the start page rather than
// "back" (see PhotoModal.tsx).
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
