import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { BrowserRouter } from 'react-router-dom'
import { queryClient } from './queryClient'
import { AppRoutes } from './AppRoutes'

export function App() {
  return (
    // Provides the TanStack Query cache to every component in the tree —
    // this is what useInfiniteQuery (in the search feature) will read from.
    <QueryClientProvider client={queryClient as QueryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      {/* Only renders in development; stripped out of the production build. */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
