import type { PhotoPage, UnsplashPhoto } from './types'

const BASE_URL = 'https://api.unsplash.com'

// Unsplash's max per page: fewer requests under the 50 req/h limit.
const PER_PAGE = 30

export type UnsplashApiErrorKind = 'rate_limit' | 'network' | 'unknown'

/** Typed error, so ErrorState can tell "offline" from "rate limit" without parsing messages. */
export class UnsplashApiError extends Error {
  kind: UnsplashApiErrorKind

  constructor(message: string, kind: UnsplashApiErrorKind) {
    super(message)
    this.name = 'UnsplashApiError'
    this.kind = kind
  }
}

function requireAccessKey(): string {
  // Read at call time, so tests can stub it.
  const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY as string | undefined
  if (!accessKey) {
    // A setup mistake, not something to show the visitor: fail loudly.
    throw new Error(
      'VITE_UNSPLASH_ACCESS_KEY is not set. Copy .env.example to .env and add your own key ',
    )
  }
  return accessKey
}

async function request(path: string, params: Record<string, string>): Promise<Response> {
  const url = new URL(`${BASE_URL}${path}`)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  // Outside the try, or the catch would mislabel a missing key as a network error.
  const accessKey = requireAccessKey()

  let response: Response
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
    })
  } catch {
    // fetch() only throws when Unsplash can't be reached at all (offline, DNS).
    throw new UnsplashApiError('Could not reach Unsplash — check your connection.', 'network')
  }

  if (!response.ok) {
    // 403 can mean rate limit or an auth problem. On a demo key it's almost
    // always the limit (docs/tech-decisions.md).
    const kind: UnsplashApiErrorKind = response.status === 403 ? 'rate_limit' : 'unknown'
    throw new UnsplashApiError(`Unsplash API responded with ${response.status}`, kind)
  }

  return response
}

// /photos only reports a next page in the `Link` header (rel="next").
// /search/photos gives total_pages instead.
function hasNextPageLink(linkHeader: string | null): boolean {
  if (!linkHeader) return false
  return linkHeader.split(',').some((part) => part.includes('rel="next"'))
}

export async function searchPhotos(query: string, page: number): Promise<PhotoPage> {
  const response = await request('/search/photos', {
    query,
    page: String(page),
    per_page: String(PER_PAGE),
  })
  const data = (await response.json()) as { total_pages: number; results: UnsplashPhoto[] }
  return {
    results: data.results,
    nextPage: page < data.total_pages ? page + 1 : null,
  }
}

/**
 * Tells Unsplash a download happened (required by their API rules).
 * Fire-and-forget: if it fails, the visitor still gets the photo.
 */
export function registerDownload(downloadLocation: string): void {
  void fetch(downloadLocation, {
    headers: { Authorization: `Client-ID ${requireAccessKey()}` },
  }).catch(() => {
    /* best-effort tracking call — nothing the user needs to see if it fails */
  })
}

/**
 * The full-size URL with `dl=`, so the browser saves the file instead of
 * showing it. `<a download>` is ignored for files on another domain, so
 * Unsplash's image server has to mark it as an attachment. Built with the
 * URL API to keep the query params urls.full already has.
 */
export function photoDownloadUrl(photo: UnsplashPhoto): string {
  const url = new URL(photo.urls.full)
  url.searchParams.set('dl', `${photo.user.username}-${photo.id}-unsplash.jpg`)
  return url.toString()
}

/** Registers the download with Unsplash, then saves the file without leaving the page. */
export function downloadPhoto(photo: UnsplashPhoto): void {
  registerDownload(photo.links.download_location)

  const link = document.createElement('a')
  link.href = photoDownloadUrl(photo)
  document.body.append(link)
  link.click()
  link.remove()
}

/** Trending feed for the start page before anyone searches, most popular first. */
export async function listPhotos(page: number): Promise<PhotoPage> {
  const response = await request('/photos', {
    page: String(page),
    per_page: String(PER_PAGE),
    order_by: 'popular',
  })
  const results = (await response.json()) as UnsplashPhoto[]
  return {
    results,
    nextPage: hasNextPageLink(response.headers.get('Link')) ? page + 1 : null,
  }
}

/** One photo by id. Only for a direct link: from the grid, the photo is already in the cache. */
export async function getPhoto(id: string): Promise<UnsplashPhoto> {
  // The id comes from the URL, so encode it. Otherwise "../search/photos"
  // could call a different endpoint with our key.
  const response = await request(`/photos/${encodeURIComponent(id)}`, {})
  return (await response.json()) as UnsplashPhoto
}
