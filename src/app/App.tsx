import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { BrowserRouter } from 'react-router-dom'
import { ErrorBoundary } from '../shared/components/ErrorBoundary/ErrorBoundary'
import { queryClient } from './queryClient'
import { AppRoutes } from './AppRoutes'

export function App() {
  return (
    <QueryClientProvider client={queryClient as QueryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ErrorBoundary>
      {/* Only renders in development; stripped out of the production build. */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
