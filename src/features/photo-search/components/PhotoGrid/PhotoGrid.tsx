import { useCallback, useRef } from 'react'
import { Masonry, useInfiniteLoader } from 'masonic'
import type { UnsplashPhoto } from '../../api/types'
import { PhotoCard } from '../PhotoCard/PhotoCard'

interface PhotoGridProps {
  photos: UnsplashPhoto[]
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}

// columnWidth/columnGutter approximate the breakpoints in wireframe-spec.md
// (4 columns desktop / 2 tablet / 1 mobile) without literal media queries —
// masonic fits as many columns of at least this width as the container
// allows, which lands close to those numbers at the documented breakpoints.
const COLUMN_WIDTH = 240
const COLUMN_GUTTER = 16 // matches the --space-3 design token

export function PhotoGrid({ photos, hasNextPage, fetchNextPage }: PhotoGridProps) {
  // A ref, not the hook's `isFetchingNextPage` state — that state only
  // updates on the *next* render, so two onRender calls firing in the same
  // tick (which happens in practice, e.g. under React StrictMode's double
  // render in development) can both read it as `false` and both fire a
  // request for the same page. A ref flips synchronously, so the second
  // call always sees the lock already held. Confirmed via the network tab:
  // without this, page 2 was fetched twice on a single mount.
  const isLoadingRef = useRef(false)

  // Fires when the rendered range approaches the end of `photos`. Since our
  // items array only ever holds photos we've actually received (no
  // placeholder slots for ones not yet fetched), masonic's default
  // "is items[index] defined" check is exactly the loaded-state logic we
  // need — nothing custom to configure there.
  const maybeLoadMore = useInfiniteLoader(
    useCallback(() => {
      if (!hasNextPage || isLoadingRef.current) return
      isLoadingRef.current = true
      fetchNextPage().finally(() => {
        isLoadingRef.current = false
      })
    }, [hasNextPage, fetchNextPage]),
    { threshold: 6 },
  )

  return (
    <Masonry
      items={photos}
      onRender={maybeLoadMore}
      render={PhotoCardRenderer}
      columnWidth={COLUMN_WIDTH}
      columnGutter={COLUMN_GUTTER}
      itemKey={(photo) => photo.id}
      overscanBy={2}
    />
  )
}

// Adapts masonic's render-prop shape ({ data, width }) to PhotoCard's own
// props ({ photo, width }) — keeps PhotoCard itself free of any masonic-
// specific naming.
function PhotoCardRenderer({ data, width }: { data: UnsplashPhoto; width: number }) {
  return <PhotoCard photo={data} width={width} />
}
