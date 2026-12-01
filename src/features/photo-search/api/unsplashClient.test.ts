import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UnsplashPhoto } from './types'
import { UnsplashApiError, getPhoto, listPhotos, registerDownload, searchPhotos } from './unsplashClient'

// Tests go through the client's public functions only (what the rest of the
// app actually calls) — never its private helpers like hasNextPageLink. That
// way the tests describe behavior, and the internals can be refactored freely
// without rewriting them.

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

// Minimal photo object — only what the client passes through untouched.
function makePhoto(id: string): UnsplashPhoto {
  return {
    id,
    description: null,
    alt_description: `photo ${id}`,
    width: 4000,
    height: 3000,
    color: null,
    urls: { raw: '', full: '', regular: '', small: '', thumb: '' },
    links: { html: '', download_location: `https://api.unsplash.com/photos/${id}/download` },
    user: { name: 'Test Person', username: 'test', links: { html: '' } },
  }
}

// Stubs fetch to answer every request with one fixed response, and returns
// the mock so tests can inspect which URL/headers were sent.
function mockFetchResponse(body: unknown, init: ResponseInit = {}) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 200, ...init }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// The URL fetch() was called with, parsed so tests can check single params.
function requestedUrl(fetchMock: ReturnType<typeof vi.fn>): URL {
  return new URL(String(fetchMock.mock.calls[0][0]))
}

describe('unsplashClient — access key', () => {
  // Regression test: the key check used to run *inside* the try/catch around
  // fetch(), so a missing key was caught and re-thrown as a 'network' error —
  // telling the developer "check your connection" when the real problem was
  // a missing .env. A setup mistake must surface as exactly that.
  it('fails with a setup error, not a network error, when the key is missing', async () => {
    vi.stubEnv('VITE_UNSPLASH_ACCESS_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const result = searchPhotos('cats', 1)

    await expect(result).rejects.toThrow(/VITE_UNSPLASH_ACCESS_KEY is not set/)
    await expect(result).rejects.not.toBeInstanceOf(UnsplashApiError)
    // Fails before any request is made — no point calling Unsplash without a key.
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends the key as a Client-ID header, never in the URL', async () => {
    const fetchMock = mockFetchResponse({ total_pages: 1, results: [] })

    await searchPhotos('cats', 1)

    const [url, options] = fetchMock.mock.calls[0]
    expect(options.headers.Authorization).toBe('Client-ID test-key')
    expect(String(url)).not.toContain('test-key')
  })
})

// The core of the "error vs. empty result" distinction (case-brief.md): each
// failure must map to the right kind, because ErrorState picks its message
// from it — a wrong kind means telling the user the wrong thing.
describe('unsplashClient — error mapping', () => {
  it('reports 403 as a rate limit (the demo key allows 50 req/h)', async () => {
    mockFetchResponse({ errors: ['Rate Limit Exceeded'] }, { status: 403 })

    await expect(searchPhotos('cats', 1)).rejects.toMatchObject({ name: 'UnsplashApiError', kind: 'rate_limit' })
  })

  it('reports other error statuses (e.g. 500) as unknown', async () => {
    mockFetchResponse({}, { status: 500 })

    await expect(searchPhotos('cats', 1)).rejects.toMatchObject({ name: 'UnsplashApiError', kind: 'unknown' })
  })

  // The other half of the access-key fix: a genuine fetch failure (offline,
  // DNS) must still be reported as 'network'.
  it('reports a failed fetch (offline, DNS) as a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(searchPhotos('cats', 1)).rejects.toMatchObject({ name: 'UnsplashApiError', kind: 'network' })
  })

  it('maps errors the same way for every endpoint, not just search', async () => {
    mockFetchResponse({}, { status: 403 })

    await expect(listPhotos(1)).rejects.toMatchObject({ kind: 'rate_limit' })
    await expect(getPhoto('abc')).rejects.toMatchObject({ kind: 'rate_limit' })
  })
})

describe('searchPhotos', () => {
  it('requests the given query and page, with the max page size (fewer requests per photo)', async () => {
    const fetchMock = mockFetchResponse({ total_pages: 5, results: [] })

    await searchPhotos('mountain lake', 2)

    const url = requestedUrl(fetchMock)
    expect(url.pathname).toBe('/search/photos')
    expect(url.searchParams.get('query')).toBe('mountain lake')
    expect(url.searchParams.get('page')).toBe('2')
    expect(url.searchParams.get('per_page')).toBe('30')
  })

  it('returns the photos and points to the next page while more exist', async () => {
    const photos = [makePhoto('a'), makePhoto('b')]
    mockFetchResponse({ total_pages: 3, results: photos })

    await expect(searchPhotos('cats', 1)).resolves.toEqual({ results: photos, nextPage: 2 })
  })

  // What stops infinite scroll: no next page → no more automatic requests.
  it('reports no next page on the last page', async () => {
    mockFetchResponse({ total_pages: 3, results: [makePhoto('a')] })

    await expect(searchPhotos('cats', 3)).resolves.toMatchObject({ nextPage: null })
  })

  // Zero hits (e.g. gibberish) → total_pages is 0: an empty, finished list,
  // which is what makes the page show EmptyState rather than an error.
  it('handles zero results as an empty, finished list — not an error', async () => {
    mockFetchResponse({ total: 0, total_pages: 0, results: [] })

    await expect(searchPhotos('xqzplaksjdfq', 1)).resolves.toEqual({ results: [], nextPage: null })
  })
})

describe('listPhotos (trending start view)', () => {
  it('requests popular photos with the max page size', async () => {
    const fetchMock = mockFetchResponse([])

    await listPhotos(1)

    const url = requestedUrl(fetchMock)
    expect(url.pathname).toBe('/photos')
    expect(url.searchParams.get('order_by')).toBe('popular')
    expect(url.searchParams.get('per_page')).toBe('30')
    expect(url.searchParams.get('page')).toBe('1')
  })

  // /photos has no total_pages — the next page is only signalled by the
  // `Link` response header, so these cover its parsing.
  it('points to the next page when the Link header has rel="next"', async () => {
    const photos = [makePhoto('a')]
    mockFetchResponse(photos, {
      headers: {
        Link: '<https://api.unsplash.com/photos?page=1>; rel="first", <https://api.unsplash.com/photos?page=2>; rel="next"',
      },
    })

    await expect(listPhotos(1)).resolves.toEqual({ results: photos, nextPage: 2 })
  })

  it('reports no next page when the Link header has no rel="next"', async () => {
    mockFetchResponse([makePhoto('a')], {
      headers: { Link: '<https://api.unsplash.com/photos?page=1>; rel="first", <https://api.unsplash.com/photos?page=9>; rel="prev"' },
    })

    await expect(listPhotos(10)).resolves.toMatchObject({ nextPage: null })
  })

  it('reports no next page when there is no Link header at all', async () => {
    mockFetchResponse([makePhoto('a')])

    await expect(listPhotos(1)).resolves.toMatchObject({ nextPage: null })
  })
})

describe('getPhoto (direct link to /photos/:id)', () => {
  it('fetches that one photo by id', async () => {
    const photo = makePhoto('abc123')
    const fetchMock = mockFetchResponse(photo)

    await expect(getPhoto('abc123')).resolves.toEqual(photo)
    expect(requestedUrl(fetchMock).pathname).toBe('/photos/abc123')
  })
})

describe('registerDownload', () => {
  // Unsplash API guideline: a download must be registered by calling the
  // photo's download_location URL as-is (query string and all).
  it('calls the download_location URL unchanged, with the key', () => {
    const fetchMock = mockFetchResponse({})
    const downloadLocation = 'https://api.unsplash.com/photos/abc/download?ixid=xyz'

    registerDownload(downloadLocation)

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe(downloadLocation)
    expect(options.headers.Authorization).toBe('Client-ID test-key')
  })

  // Best-effort: a failed tracking call must never surface to the user.
  // Vitest fails the run on any unhandled promise rejection, so if the error
  // weren't swallowed, this test would fail even without an explicit assertion.
  it('swallows a failed request instead of throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    expect(() => registerDownload('https://api.unsplash.com/photos/abc/download')).not.toThrow()
    // Let the rejected promise settle, so an unswallowed error would surface here.
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
})
