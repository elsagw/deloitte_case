import { useInfiniteQuery } from '@tanstack/react-query'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { listPhotos, searchPhotos } from './unsplashClient'

const SEARCH_DEBOUNCE_MS = 400

interface UsePhotoSearchOptions {
  /** Off for a direct link in PhotoModal, so it doesn't fetch a list it won't use. */
  enabled?: boolean
}

/**
 * Empty query = trending feed, otherwise search. The grid only ever sees
 * "photos + load more". PhotoModal calls this with the same query to reuse
 * the cached list for prev/next.
 */
export function usePhotoSearch(rawQuery: string, options: UsePhotoSearchOptions = {}) {
  // Debounced here, next to the request it protects. SearchBar stays a plain input.
  const query = useDebouncedValue(rawQuery, SEARCH_DEBOUNCE_MS).trim()

  return useInfiniteQuery({
    queryKey: ['photos', query],
    queryFn: ({ pageParam }) => (query === '' ? listPhotos(pageParam) : searchPhotos(query, pageParam)),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: options.enabled ?? true,
  })
}
