import { onlineManager } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeUnsplash } from '../../test/fakeUnsplash'
import type { FakeUnsplash } from '../../test/fakeUnsplash'
import { makePhoto } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import type { UnsplashPhoto } from './api/types'
import { PhotoSearchPage } from './PhotoSearchPage'

// Integration tests: the real page, real hooks, real TanStack Query, real
// SearchBar/ThemeRow/EmptyState/ErrorState — only two things are faked:
//
// 1. The network (fetch) — a tiny fake Unsplash (src/test/fakeUnsplash.ts).
//
// 2. The masonry grid — masonic measures real layout (ResizeObserver, element
//    sizes), which jsdom doesn't have; it crashes there. These tests are
//    about the data flow (query → request → which state is shown), not
//    layout, so the grid is swapped for a plain list of photo names, plus a
//    "Load more" button standing in for scrolling to the end. The grid
//    itself belongs in a real-browser (E2E) test.
vi.mock('./components/PhotoGrid/PhotoGrid', () => ({
  PhotoGrid: ({
    photos,
    hasNextPage,
    fetchNextPage,
  }: {
    photos: UnsplashPhoto[]
    hasNextPage: boolean
    fetchNextPage: () => void
  }) => (
    <>
      <ul aria-label="Photos">
        {photos.map((photo) => (
          <li key={photo.id}>{photo.alt_description}</li>
        ))}
      </ul>
      {hasNextPage && (
        <button type="button" onClick={() => fetchNextPage()}>
          Load more
        </button>
      )}
    </>
  ),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  onlineManager.setOnline(true)
})

// Every search query actually sent to Unsplash, in order.
function searchedQueries(fetchMock: ReturnType<typeof fakeUnsplash>): string[] {
  return fetchMock.mock.calls
    .map(([input]) => new URL(String(input)))
    .filter((url) => url.pathname === '/search/photos')
    .map((url) => url.searchParams.get('query') ?? '')
}

const searchBox = () => screen.getByRole('searchbox', { name: /search for images/i })
const topic = (name: string) => screen.getByRole('button', { name })

describe('PhotoSearchPage', () => {
  it('shows the trending feed on first visit, with "Trending" marked active', async () => {
    fakeUnsplash({ trending: [makePhoto('t1'), makePhoto('t2')], search: {} })
    renderWithProviders(<PhotoSearchPage />)

    expect(await screen.findByText('photo t1')).toBeInTheDocument()
    expect(screen.getByText('photo t2')).toBeInTheDocument()
    expect(topic('Trending')).toHaveAttribute('aria-pressed', 'true')
  })

  // Rate limit (50 req/h): typing sends nothing, Enter sends ONE request
  // for the whole word — however fast or slow it was typed.
  it('searches only on Enter, with one request for the whole word', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeUnsplash({ trending: [makePhoto('t1')], search: { cats: [makePhoto('c1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.type(searchBox(), 'cats')
    expect(searchedQueries(fetchMock)).toEqual([])
    expect(screen.getByText('photo t1')).toBeInTheDocument()

    await user.keyboard('{Enter}')

    expect(await screen.findByText('photo c1')).toBeInTheDocument()
    expect(searchedQueries(fetchMock)).toEqual(['cats'])
  })

  it('clicking the magnifying glass searches for what is typed, like Enter', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeUnsplash({ trending: [makePhoto('t1')], search: { cats: [makePhoto('c1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.type(searchBox(), 'cats')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByText('photo c1')).toBeInTheDocument()
    expect(searchedQueries(fetchMock)).toEqual(['cats'])
  })

  // "What happens when a search does not result in any data?" (case brief)
  it('shows a calm "no results" message — not an error — when nothing matches', async () => {
    const user = userEvent.setup()
    fakeUnsplash({ trending: [makePhoto('t1')], search: {} })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.type(searchBox(), 'xqzpl{Enter}')

    expect(await screen.findByRole('status')).toHaveTextContent('No results for “xqzpl”')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  // "What happens when no images could be retrieved?" (case brief) — and the
  // rate-limit plan in tech-decisions.md: a visible, honest pause with a
  // retry, never a crash or an empty screen that looks like a bug.
  it('on a rate limit, shows an error with a retry button — and retrying loads the photos', async () => {
    const user = userEvent.setup()
    const api: FakeUnsplash = { trending: [makePhoto('t1')], search: {}, failWithStatus: 403 }
    fakeUnsplash(api)
    renderWithProviders(<PhotoSearchPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/request limit/i)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    api.failWithStatus = undefined // the limit has reset
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('photo t1')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  // Clicking "Try again" must show that something is happening: otherwise the
  // box looks exactly the same while it tries, and it reads as a broken button.
  // Disabled while trying, so repeated clicks don't use up more requests.
  it('shows "Trying again…" on the button while the retry is running', async () => {
    const user = userEvent.setup()
    const api: FakeUnsplash = { trending: [makePhoto('t1')], search: {}, failWithStatus: 403 }
    fakeUnsplash(api)
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByRole('alert')

    // The retry never answers, so the "trying" state stays visible.
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('button', { name: 'Trying again…' })).toBeDisabled()
  })

  it('shows "Trying again…" when retrying a failed next page too', async () => {
    const user = userEvent.setup()
    const api: FakeUnsplash = { trending: [makePhoto('t1')], moreTrendingPages: [[makePhoto('t2')]], search: {} }
    fakeUnsplash(api)
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')
    api.failWithStatus = 403
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    await screen.findByRole('alert')

    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('button', { name: 'Trying again…' })).toBeDisabled()
    expect(screen.getByText('photo t1')).toBeInTheDocument()
  })

  // Offline: TanStack Query pauses requests by default when the browser is
  // offline, which left the page blank (no skeleton, no error). The visitor
  // must get the "check your connection" message instead.
  it('when offline, shows the connection error instead of a blank page', async () => {
    onlineManager.setOnline(false)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    renderWithProviders(<PhotoSearchPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/check your connection/i)
  })

  // Rate limit mid-scroll: the photos already loaded must stay, scrolling must
  // not quietly retry, and "Try again" must fetch only the failed page, not
  // every loaded page again (refetch() would).
  it('when the next page fails, keeps the loaded photos and retries only that page', async () => {
    const user = userEvent.setup()
    const api: FakeUnsplash = { trending: [makePhoto('t1')], moreTrendingPages: [[makePhoto('t2')]], search: {} }
    const fetchMock = fakeUnsplash(api)
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    api.failWithStatus = 403
    await user.click(screen.getByRole('button', { name: 'Load more' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/request limit/i)
    expect(screen.getByText('photo t1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()

    api.failWithStatus = undefined // the limit has reset
    const callsBefore = fetchMock.mock.calls.length
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('photo t2')).toBeInTheDocument()
    expect(screen.getByText('photo t1')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    const retried = fetchMock.mock.calls.slice(callsBefore).map(([input]) => new URL(String(input)))
    expect(retried.map((url) => url.searchParams.get('page'))).toEqual(['2'])
  })

  // Deliberate design (docs/design.md): a topic sets the real search query
  // but is NOT written into the search box — the underline is the only marker.
  it('clicking a topic searches for it without writing it into the search box', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeUnsplash({ trending: [makePhoto('t1')], search: { Nature: [makePhoto('n1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.click(topic('Nature'))

    expect(await screen.findByText('photo n1')).toBeInTheDocument()
    expect(searchedQueries(fetchMock)).toEqual(['Nature'])
    expect(searchBox()).toHaveValue('')
    expect(topic('Nature')).toHaveAttribute('aria-pressed', 'true')
    expect(topic('Trending')).toHaveAttribute('aria-pressed', 'false')
  })

  it('searching after choosing a topic switches to the typed search and deactivates the topic', async () => {
    const user = userEvent.setup()
    fakeUnsplash({
      trending: [makePhoto('t1')],
      search: { Nature: [makePhoto('n1')], cats: [makePhoto('c1')] },
    })
    renderWithProviders(<PhotoSearchPage />)
    await user.click(topic('Nature'))
    await screen.findByText('photo n1')

    await user.type(searchBox(), 'cats{Enter}')

    expect(await screen.findByText('photo c1')).toBeInTheDocument()
    expect(topic('Nature')).toHaveAttribute('aria-pressed', 'false')
  })

  it('clearing the search goes back to the trending feed', async () => {
    const user = userEvent.setup()
    fakeUnsplash({ trending: [makePhoto('t1')], search: { cats: [makePhoto('c1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await user.type(searchBox(), 'cats{Enter}')
    await screen.findByText('photo c1')

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(await screen.findByText('photo t1')).toBeInTheDocument()
    expect(searchBox()).toHaveValue('')
    await waitFor(() => expect(topic('Trending')).toHaveAttribute('aria-pressed', 'true'))
  })
})
