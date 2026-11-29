import { useInfiniteQuery } from '@tanstack/react-query'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { listPhotos, searchPhotos } from './unsplashClient'

const SEARCH_DEBOUNCE_MS = 400

interface UsePhotoSearchOptions {
  // PhotoModal sets this to false when it has no search context to reuse
  // (a direct visit to /photos/:id) — prevents it from accidentally
  // triggering a real trending-feed fetch it has no use for.
  enabled?: boolean
}

// One hook for both states the start page can be in (wireframe-spec.md):
// an empty query shows the trending feed, a real query searches. Unifying
// them here means the grid we build next only ever deals with "a list of
// photos, plus a way to load more" — never which endpoint produced it.
//
// PhotoModal also calls this directly (same rawQuery, same query key) to
// read the exact same cached list a photo was opened from — that's how its
// prev/next navigation works, without introducing any shared/global state.
export function usePhotoSearch(rawQuery: string, options: UsePhotoSearchOptions = {}) {
  // Debounced here, not inside SearchBar — this is where the rate-limit
  // reasoning (docs/tech-decisions.md) actually belongs, next to the code
  // that makes the request. SearchBar stays a plain controlled input.
  const query = useDebouncedValue(rawQuery, SEARCH_DEBOUNCE_MS).trim()

  return useInfiniteQuery({
    queryKey: ['photos', query],
    queryFn: ({ pageParam }) => (query === '' ? listPhotos(pageParam) : searchPhotos(query, pageParam)),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: options.enabled ?? true,
  })
}
