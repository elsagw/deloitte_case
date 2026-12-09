import type { PhotoPage, UnsplashPhoto } from './types'

const BASE_URL = 'https://api.unsplash.com'

// Unsplash's own max — fewer total requests for the same number of photos,
// which matters directly for the demo key's 50 req/h limit (tech-decisions.md).
const PER_PAGE = 30

export type UnsplashApiErrorKind = 'rate_limit' | 'network' | 'unknown'

// A typed error so the UI layer (the future Fel-state component) can tell
// "we're offline" apart from "Unsplash rejected the request" without
// string-matching error messages.
export class UnsplashApiError extends Error {
  kind: UnsplashApiErrorKind

  constructor(message: string, kind: UnsplashApiErrorKind) {
    super(message)
    this.name = 'UnsplashApiError'
    this.kind = kind
  }
}

function requireAccessKey(): string {
  // Read at call time, not once at module load — same value in the running
  // app (Vite inlines it at build time either way), but lets tests stub it.
  const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY as string | undefined
  if (!accessKey) {
    // A missing key is a setup mistake, not something the Fel-state UI
    // should try to explain to an end user — fail loudly and specifically
    // instead of letting every request mysteriously come back unauthorized.
    throw new Error(
      'VITE_UNSPLASH_ACCESS_KEY is not set. Copy .env.example to .env and add your own key ' +
        '(see https://unsplash.com/oauth/applications).',
    )
  }
  return accessKey
}

async function request(path: string, params: Record<string, string>): Promise<Response> {
  const url = new URL(`${BASE_URL}${path}`)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  // Deliberately OUTSIDE the try below: a missing key is a setup error and
  // must surface as one — inside the try, the catch would relabel it as a
  // 'network' error ("check your connection"), which is misleading.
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
    // fetch() only throws for things like being offline or a DNS failure —
    // a real network problem, distinct from Unsplash responding with an
    // error status (handled below).
    throw new UnsplashApiError('Could not reach Unsplash — check your connection.', 'network')
  }

  if (!response.ok) {
    // Unsplash returns 403 both for an exhausted rate limit and for some
    // auth problems. 403 is by far the most likely cause on a demo key
    // (50 req/h), so we surface it as the rate-limit kind — see the
    // reasoning in docs/tech-decisions.md.
    const kind: UnsplashApiErrorKind = response.status === 403 ? 'rate_limit' : 'unknown'
    throw new UnsplashApiError(`Unsplash API responded with ${response.status}`, kind)
  }

  return response
}

// Parses the `Link` response header Unsplash sends on /photos, e.g.
// `<https://api.unsplash.com/photos?page=2>; rel="next", <...>; rel="last"`.
// /search/photos doesn't need this — it reports total_pages directly.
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

// Unsplash API guideline: downloading a photo must GET its `download_location`
// URL (a full URL, query string and all — not rebuilt here) to register the
// download against the photographer, separate from actually fetching the image
// bytes. Fire-and-forget: a failure here shouldn't block the user from getting
// their photo, so errors are swallowed rather than thrown.
export function registerDownload(downloadLocation: string): void {
  void fetch(downloadLocation, {
    headers: { Authorization: `Client-ID ${requireAccessKey()}` },
  }).catch(() => {
    /* best-effort tracking call — nothing the user needs to see if it fails */
  })
}

// The full-size photo URL, changed so the browser SAVES the file instead of
// showing it. Why not just <a download>: browsers ignore the `download`
// attribute for files on another domain (images.unsplash.com ≠ our site) —
// a security rule, so a site can't make you save another site's file under a
// name it chose. Instead the image server itself has to say "this is an
// attachment": Unsplash's image CDN (imgix) does exactly that when the URL has
// a `dl=<filename>` parameter (verified: it then answers with
// `Content-Disposition: attachment`). Same approach unsplash.com uses itself.
//
// Built with the URL API rather than string concatenation: urls.full already
// has a query string (Unsplash's own tracking params), which must be kept.
export function photoDownloadUrl(photo: UnsplashPhoto): string {
  const url = new URL(photo.urls.full)
  url.searchParams.set('dl', `${photo.user.username}-${photo.id}-unsplash.jpg`)
  return url.toString()
}

// What every Download button does: register the download with Unsplash
// (required by their API guidelines, see registerDownload) and then save the
// file. Clicking a temporary link to an attachment URL starts the download
// without leaving or reloading the page, and without opening a new tab.
export function downloadPhoto(photo: UnsplashPhoto): void {
  registerDownload(photo.links.download_location)

  const link = document.createElement('a')
  link.href = photoDownloadUrl(photo)
  document.body.append(link)
  link.click()
  link.remove()
}

// Used for the trending start view (docs/design.md) when there's
// no search query yet — ordered by popularity so the grid never feels random.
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

// Fetches a single photo directly by id. Only needed as a fallback for
// PhotoModal: when a photo was opened from the grid, its full data is
// already sitting in the search/trending cache (see usePhoto.ts) and this
// is never called — this exists for a direct/pasted link to /photos/:id,
// where there's no list in cache to find the photo in.
export async function getPhoto(id: string): Promise<UnsplashPhoto> {
  // encodeURIComponent: the id comes straight from the URL, so it is untrusted.
  // Without it, an id like "../search/photos" could make the app call a
  // different Unsplash endpoint (with our key) than the one intended.
  const response = await request(`/photos/${encodeURIComponent(id)}`, {})
  return (await response.json()) as UnsplashPhoto
}
