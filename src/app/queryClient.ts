import { QueryClient } from '@tanstack/react-query'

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
      retry: 1,
    },
  },
})
