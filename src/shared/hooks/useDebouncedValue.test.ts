import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedValue } from './useDebouncedValue'

// Fake timers: instead of really waiting 400 ms per test, we move a simulated
// clock forward by hand with vi.advanceTimersByTime — fast and deterministic
// (no flaky "was it 399 or 401 ms?" timing on a slow CI machine).
beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const DELAY = 400

function renderDebounced(initialValue: string) {
  return renderHook(({ value }) => useDebouncedValue(value, DELAY), {
    initialProps: { value: initialValue },
  })
}

describe('useDebouncedValue', () => {
  // The very first value must not be delayed — otherwise the trending feed
  // on page load would wait 400 ms for no reason.
  it('returns the initial value immediately', () => {
    const { result } = renderDebounced('')

    expect(result.current).toBe('')
  })

  it('keeps the old value until the delay has passed, then updates', () => {
    const { result, rerender } = renderDebounced('')

    rerender({ value: 'cats' })
    act(() => vi.advanceTimersByTime(DELAY - 1))
    expect(result.current).toBe('')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('cats')
  })

  // The whole point (docs/tech-decisions.md): typing "cats" fast must result
  // in ONE search for "cats" — not separate requests for "c", "ca", "cat".
  // Each keystroke restarts the wait, so intermediate values never come out.
  it('skips intermediate values while the input keeps changing', () => {
    const { result, rerender } = renderDebounced('')
    const seen: string[] = []

    for (const value of ['c', 'ca', 'cat', 'cats']) {
      rerender({ value })
      act(() => vi.advanceTimersByTime(DELAY / 2)) // typing faster than the delay
      seen.push(result.current)
    }
    act(() => vi.advanceTimersByTime(DELAY))
    seen.push(result.current)

    expect(seen).toEqual(['', '', '', '', 'cats'])
  })

  // No timer left running after the component is gone — a leftover timer
  // would try to update state on an unmounted component.
  it('cancels the pending update on unmount', () => {
    const { rerender, unmount } = renderDebounced('')

    rerender({ value: 'cats' })
    expect(vi.getTimerCount()).toBe(1)

    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
