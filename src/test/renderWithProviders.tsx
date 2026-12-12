import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { queryClient as appQueryClient } from '../app/queryClient'

/** A path, or a path with router state (like the browser keeps it after a reload). */
type Route = string | { pathname: string; state?: unknown }

/**
 * Same providers as the app, with test tweaks: a new QueryClient per test so
 * cached photos don't leak between tests (same defaults, but retry off so
 * error tests don't wait), and MemoryRouter so a test can start at any route.
 */
export function renderWithProviders(ui: ReactElement, { route = '/' }: { route?: Route } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { ...appQueryClient.getDefaultOptions().queries, retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}
