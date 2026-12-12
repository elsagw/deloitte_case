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

// masonic fits as many 240px columns as there's room for: roughly 4/2/1
// columns (docs/design.md) without media queries.
const COLUMN_WIDTH = 240
const COLUMN_GUTTER = 16 // matches the --space-3 design token

export function PhotoGrid({ photos, hasNextPage, fetchNextPage, hasInteracted, query }: PhotoGridProps) {
  // A ref, so renderCard can read the query without depending on it.
  // Otherwise every new search would remount all cards.
  const queryRef = useRef(query)
  useEffect(() => {
    queryRef.current = query
  }, [query])

  // A ref, not isFetchingNextPage: state updates one render late, so two quick
  // calls could both fetch the same page (seen in the network tab).
  const isLoadingRef = useRef(false)

  // Loads more near the end. `photos` only holds loaded photos, so masonic's
  // default check works as is.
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

  // masonic needs a stable render component. Memoized on hasInteracted only
  // (it changes once per session), or every visible card would remount.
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
      // masonic's defaults (tabIndex 0, role "grid") make the whole grid a Tab
      // stop and promise arrow-key navigation we don't have. A list fits, and
      // Tab goes straight to the photos.
      tabIndex={-1}
      role="list"
    />
  )
}
