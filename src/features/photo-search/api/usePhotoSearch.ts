import { useInfiniteQuery } from '@tanstack/react-query'
import { listPhotos, searchPhotos } from './unsplashClient'

interface UsePhotoSearchOptions {
  /** Off for a direct link in PhotoModal, so it doesn't fetch a list it won't use. */
  enabled?: boolean
}

/**
 * Empty query = trending feed, otherwise search. The grid only ever sees
 * "photos + load more". PhotoModal calls this with the same query to reuse
 * the cached list for prev/next.
 */
export function usePhotoSearch(query: string, options: UsePhotoSearchOptions = {}) {
  return useInfiniteQuery({
    queryKey: ['photos', query],
    // signal: TanStack Query cancels the request when the answer is no longer
    // needed, e.g. a new search starts before this one has answered.
    queryFn: ({ pageParam, signal }) =>
      query === '' ? listPhotos(pageParam, signal) : searchPhotos(query, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: options.enabled ?? true,
  })
}
