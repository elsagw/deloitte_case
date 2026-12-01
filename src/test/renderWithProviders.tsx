import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { queryClient as appQueryClient } from '../app/queryClient'

// Renders a component inside the same providers the real app has (App.tsx),
// with two test-specific differences:
//
// - A NEW QueryClient per test: the app's shared one would carry cached
//   photos from one test into the next, so tests could pass or fail
//   depending on the order they run in. It reuses the app's own defaults
//   (notably staleTime, which is what lets the modal reuse the grid's cache
//   without refetching) so tests behave like the real app.
// - retry: false — the app retries a failed request once; in a test about
//   error states that just adds a delay before the error shows up.
//
// MemoryRouter instead of BrowserRouter: same routing, but the URL lives in
// memory, so a test can start at any route without touching the real one.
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
