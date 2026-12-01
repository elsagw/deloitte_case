import { afterEach, describe, expect, it, vi } from 'vitest'
import { UnsplashApiError, searchPhotos } from './unsplashClient'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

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

  // The other half of the same fix: a genuine fetch failure (offline, DNS)
  // must still be reported as 'network' — moving the key check out of the
  // try block must not change that.
  it('still reports a real fetch failure as a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(searchPhotos('cats', 1)).rejects.toMatchObject({
      name: 'UnsplashApiError',
      kind: 'network',
    })
  })
})
