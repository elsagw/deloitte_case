import { vi } from 'vitest'
import type { UnsplashPhoto } from '../features/photo-search/api/types'

// Fake Unsplash API for tests, installed as the global fetch. Tests must never
// hit the real API: it has a rate limit and can fail for reasons outside our code.

export interface FakeUnsplash {
  /** Page 1 of the trending feed. */
  trending: UnsplashPhoto[]
  /** Trending pages after the first (page 2, 3, ...). */
  moreTrendingPages?: UnsplashPhoto[][]
  search: Record<string, UnsplashPhoto[]>
  /**
   * When set, every request fails with this status (e.g. 403 = rate limit).
   * Can be changed mid-test, e.g. to simulate the limit resetting.
   */
  failWithStatus?: number
}

/**
 * Answers /photos (trending), /search/photos and /photos/:id from the given
 * data; anything else is a 404. Returns the fetch mock so tests can check
 * which requests were made. Call vi.unstubAllGlobals() in afterEach.
 */
export function fakeUnsplash(api: FakeUnsplash) {
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = new URL(String(input))
    if (api.failWithStatus) return new Response('{}', { status: api.failWithStatus })

    if (url.pathname === '/photos') {
      const pages = [api.trending, ...(api.moreTrendingPages ?? [])]
      const page = Number(url.searchParams.get('page') ?? '1')
      // Like the real API: the next page is only announced in the Link header.
      const headers = page < pages.length ? { Link: '<https://api.unsplash.com/photos>; rel="next"' } : undefined
      return Response.json(pages[page - 1] ?? [], { headers })
    }

    if (url.pathname === '/search/photos') {
      const results = api.search[url.searchParams.get('query') ?? ''] ?? []
      return Response.json({ total_pages: results.length > 0 ? 1 : 0, results })
    }

    const singlePhoto = url.pathname.match(/^\/photos\/([^/]+)$/)
    if (singlePhoto) {
      const all = [...api.trending, ...(api.moreTrendingPages ?? []).flat(), ...Object.values(api.search).flat()]
      const photo = all.find((candidate) => candidate.id === singlePhoto[1])
      return photo ? Response.json(photo) : new Response('{}', { status: 404 })
    }

    // e.g. the download-tracking call — accepted, nothing to return.
    return Response.json({})
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Paths of every request made to the fake API, in order, e.g. "/photos/abc". */
export function requestedPaths(fetchMock: ReturnType<typeof fakeUnsplash>): string[] {
  return fetchMock.mock.calls.map(([input]) => new URL(String(input)).pathname)
}
