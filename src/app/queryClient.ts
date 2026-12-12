import { QueryClient } from '@tanstack/react-query'
import { UnsplashApiError } from '../features/photo-search/api/unsplashClient'

/**
 * Retry a failed request once, but never on a rate limit: that only fails
 * again and uses up another of the 50 requests per hour.
 */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof UnsplashApiError && error.kind === 'rate_limit') return false
  return failureCount < 1
}

/**
 * One shared cache for all Unsplash requests. `staleTime` stops remounts from
 * refetching data we already have, which would burn the 50 req/h limit.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes — same search stays cached, no refetch
      retry: shouldRetry,
      // Off: by default, coming back to the tab refetches stale data, and for
      // the infinite grid that's one request per loaded page, for photos that
      // rarely change.
      refetchOnWindowFocus: false,
      // 'always': try even when the browser says it's offline. The default
      // ('online') pauses the request instead, which left the page blank:
      // no skeleton and no error. Now the fetch fails and the visitor sees
      // "check your connection".
      networkMode: 'always',
    },
  },
})
