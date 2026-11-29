import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Masonry, useInfiniteLoader } from 'masonic'
import type { UnsplashPhoto } from '../../api/types'
import { PhotoCard } from '../PhotoCard/PhotoCard'

interface PhotoGridProps {
  photos: UnsplashPhoto[]
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
  hasInteracted: boolean
  query: string
}

// columnWidth/columnGutter approximate the breakpoints in wireframe-spec.md
// (4 columns desktop / 2 tablet / 1 mobile) without literal media queries —
// masonic fits as many columns of at least this width as the container
// allows, which lands close to those numbers at the documented breakpoints.
const COLUMN_WIDTH = 240
const COLUMN_GUTTER = 16 // matches the --space-3 design token

export function PhotoGrid({ photos, hasNextPage, fetchNextPage, hasInteracted, query }: PhotoGridProps) {
  // Kept fresh via an effect (not written directly during render — React
  // refs shouldn't be mutated while rendering) but NOT a dependency of
  // renderCard's useMemo below — a ref read at call time, so renderCard's
  // identity (and thus whether masonic remounts every card) only depends on
  // hasInteracted, never on the query changing with every keystroke.
  const queryRef = useRef(query)
  useEffect(() => {
    queryRef.current = query
  }, [query])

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

  // masonic's `render` prop must be a stable component — PhotoCard needs
  // `hasInteracted`, which isn't part of masonic's own {data, width} render
  // shape, so it's threaded in via closure. Memoized on [hasInteracted] only:
  // that's false for the whole session until the visitor's first click, then
  // flips to true exactly once — a brand new component identity on every
  // PhotoGrid render would otherwise force masonic to remount every visible
  // card each time.
  const renderCard = useMemo(() => {
    function PhotoCardRenderer({ data, width }: { data: UnsplashPhoto; width: number }) {
      return (
        <PhotoCard photo={data} width={width} hasInteracted={hasInteracted} query={queryRef.current} />
      )
    }
    return PhotoCardRenderer
  }, [hasInteracted])

  return (
    <Masonry
      items={photos}
      onRender={maybeLoadMore}
      render={renderCard}
      columnWidth={COLUMN_WIDTH}
      columnGutter={COLUMN_GUTTER}
      itemKey={(photo) => photo.id}
      overscanBy={2}
    />
  )
}
