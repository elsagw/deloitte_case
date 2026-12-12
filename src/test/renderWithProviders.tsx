import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { queryClient as appQueryClient } from '../app/queryClient'

/**
 * Same providers as the app, with test tweaks: a new QueryClient per test so
 * cached photos don't leak between tests (same defaults, but retry off so
 * error tests don't wait), and MemoryRouter so a test can start at any route.
 */
export function renderWithProviders(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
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
