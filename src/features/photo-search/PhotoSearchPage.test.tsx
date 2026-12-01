import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makePhoto } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import type { UnsplashPhoto } from './api/types'
import { PhotoSearchPage } from './PhotoSearchPage'

// Integration tests: the real page, real hooks, real TanStack Query, real
// SearchBar/ThemeRow/EmptyState/ErrorState — only two things are faked:
//
// 1. The network (fetch) — a tiny fake Unsplash below. Tests must never hit
//    the real API (50 req/h, and a test that depends on an outside service
//    fails for reasons that have nothing to do with our code).
//
// 2. The masonry grid — masonic measures real layout (ResizeObserver, element
//    sizes), which jsdom doesn't have; it crashes there. These tests are
//    about the data flow (query → request → which state is shown), not
//    layout, so the grid is swapped for a plain list of photo names. The grid
//    itself belongs in a real-browser (E2E) test.
vi.mock('./components/PhotoGrid/PhotoGrid', () => ({
  PhotoGrid: ({ photos }: { photos: UnsplashPhoto[] }) => (
    <ul aria-label="Photos">
      {photos.map((photo) => (
        <li key={photo.id}>{photo.alt_description}</li>
      ))}
    </ul>
  ),
}))

afterEach(() => {
  vi.unstubAllGlobals()
})

interface FakeUnsplash {
  trending: UnsplashPhoto[]
  search: Record<string, UnsplashPhoto[]>
  // When set, every request fails with this status (e.g. 403 = rate limit).
  failWithStatus?: number
}

// A fake Unsplash API: answers /photos and /search/photos from the given
// data. Returns the fetch mock so tests can check which requests were made.
function fakeUnsplash(api: FakeUnsplash) {
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = new URL(String(input))
    if (api.failWithStatus) return new Response('{}', { status: api.failWithStatus })

    if (url.pathname === '/photos') return Response.json(api.trending)
    if (url.pathname === '/search/photos') {
      const results = api.search[url.searchParams.get('query') ?? ''] ?? []
      return Response.json({ total_pages: results.length > 0 ? 1 : 0, results })
    }
    throw new Error(`Unexpected request in test: ${url}`)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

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

  // The debounce, proven end to end: typing "cats" fast sends ONE request
  // for "cats" — not one each for "c", "ca", "cat" (rate limit, 50 req/h).
  it('typing a search sends one request for the whole word, then shows the results', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeUnsplash({ trending: [makePhoto('t1')], search: { cats: [makePhoto('c1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.type(searchBox(), 'cats')

    expect(await screen.findByText('photo c1')).toBeInTheDocument()
    expect(searchedQueries(fetchMock)).toEqual(['cats'])
  })

  // "What happens when a search does not result in any data?" (case brief)
  it('shows a calm "no results" message — not an error — when nothing matches', async () => {
    const user = userEvent.setup()
    fakeUnsplash({ trending: [makePhoto('t1')], search: {} })
    renderWithProviders(<PhotoSearchPage />)
    await screen.findByText('photo t1')

    await user.type(searchBox(), 'xqzpl')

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

  // Deliberate design (wireframe-spec.md): a topic sets the real search query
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

  it('typing after choosing a topic switches to the typed search and deactivates the topic', async () => {
    const user = userEvent.setup()
    fakeUnsplash({
      trending: [makePhoto('t1')],
      search: { Nature: [makePhoto('n1')], cats: [makePhoto('c1')] },
    })
    renderWithProviders(<PhotoSearchPage />)
    await user.click(topic('Nature'))
    await screen.findByText('photo n1')

    await user.type(searchBox(), 'cats')

    expect(await screen.findByText('photo c1')).toBeInTheDocument()
    expect(topic('Nature')).toHaveAttribute('aria-pressed', 'false')
  })

  it('clearing the search goes back to the trending feed', async () => {
    const user = userEvent.setup()
    fakeUnsplash({ trending: [makePhoto('t1')], search: { cats: [makePhoto('c1')] } })
    renderWithProviders(<PhotoSearchPage />)
    await user.type(searchBox(), 'cats')
    await screen.findByText('photo c1')

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(await screen.findByText('photo t1')).toBeInTheDocument()
    expect(searchBox()).toHaveValue('')
    await waitFor(() => expect(topic('Trending')).toHaveAttribute('aria-pressed', 'true'))
  })
})
