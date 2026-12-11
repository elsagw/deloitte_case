import { QueryClient } from '@tanstack/react-query'
import { UnsplashApiError } from '../features/photo-search/api/unsplashClient'

// Try a failed request once more — unless it failed because the rate limit
// ran out. Asking again then gives the same error for sure, and just uses up
// one more of the 50 requests per hour (docs/tech-decisions.md).
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof UnsplashApiError && error.kind === 'rate_limit') return false
  return failureCount < 1
}

// One shared cache for every request the app makes to Unsplash.
// `staleTime` matters here specifically because of the API's rate limit
// (see docs/tech-decisions.md): without it, React Query treats data as
// instantly stale and can refetch on every component remount, which burns
// through the 50 req/h demo quota far faster than the user is actually
// asking for new data.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes — same search stays cached, no refetch
      retry: shouldRetry,
    },
  },
})
