import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

// A smoke test, not a feature test: it only proves the wiring (router +
// query client + jsdom + Testing Library) actually works end to end, before
// we build real features on top of it. Real tests arrive with the features.
describe('App', () => {
  it('renders the search page at the root route', () => {
    render(<App />)
    expect(screen.getByText(/search page/i)).toBeInTheDocument()
  })
})
