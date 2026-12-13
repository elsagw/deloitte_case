import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

// A smoke test, not a feature test: it only proves the wiring (router +
// query client + jsdom + Testing Library) works end to end. Real
// request/response behavior belongs to the API client's own tests, not here.
describe('App', () => {
  beforeEach(() => {
    // The trending feed (listPhotos) fires on mount with an empty search
    // query — stub fetch so this smoke test never makes a real network call.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify([]), { status: 200 })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the search bar at the root route', () => {
    render(<App />)
    expect(screen.getByPlaceholderText(/search for images/i)).toBeInTheDocument()
  })

  it('sends an unknown URL to the start page instead of a blank page', () => {
    window.history.pushState(null, '', '/no-such-page')
    render(<App />)
    expect(window.location.pathname).toBe('/')
    expect(screen.getByPlaceholderText(/search for images/i)).toBeInTheDocument()
  })
})
