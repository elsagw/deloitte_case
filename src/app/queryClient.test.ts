import { describe, expect, it } from 'vitest'
import { UnsplashApiError } from '../features/photo-search/api/unsplashClient'
import { queryClient, shouldRetry } from './queryClient'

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

// You'd never notice this one by clicking around, only on the rate limit:
// back in the tab after 5 minutes, every loaded page would be fetched again.
describe('queryClient defaults', () => {
  it('does not refetch when the visitor comes back to the tab', () => {
    expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false)
  })
})
