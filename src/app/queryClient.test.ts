import { describe, expect, it } from 'vitest'
import { UnsplashApiError } from '../features/photo-search/api/unsplashClient'
import { shouldRetry } from './queryClient'

describe('shouldRetry', () => {
  it('retries a normal failure once', () => {
    const error = new UnsplashApiError('offline', 'network')
    expect(shouldRetry(0, error)).toBe(true)
    expect(shouldRetry(1, error)).toBe(false)
  })

  it('never retries a rate limit — it would only use up another request', () => {
    const error = new UnsplashApiError('limit', 'rate_limit')
    expect(shouldRetry(0, error)).toBe(false)
  })
})
