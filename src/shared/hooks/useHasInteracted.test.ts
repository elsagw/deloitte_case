import { fireEvent, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useHasInteracted } from './useHasInteracted'

// Gates PhotoCard's hover caption: it should never pop up for a cursor that
// merely rests over the page before the visitor has engaged with it.
describe('useHasInteracted', () => {
  it('is false before the visitor has clicked anything', () => {
    const { result } = renderHook(() => useHasInteracted())

    expect(result.current).toBe(false)
  })

  it('becomes true after a click anywhere on the page', () => {
    const { result } = renderHook(() => useHasInteracted())

    fireEvent.click(document.body)

    expect(result.current).toBe(true)
  })

  // The exact case the hook exists for: the mouse moving over the page is
  // not engagement — only a click is.
  it('ignores mouse movement — moving the cursor is not interacting', () => {
    const { result } = renderHook(() => useHasInteracted())

    fireEvent.mouseMove(document.body)
    fireEvent.mouseOver(document.body)

    expect(result.current).toBe(false)
  })

  // The listener is registered with { once: true }; this proves that once
  // it's gone the value doesn't flip back or break on later clicks.
  it('stays true after further clicks', () => {
    const { result } = renderHook(() => useHasInteracted())

    fireEvent.click(document.body)
    fireEvent.click(document.body)

    expect(result.current).toBe(true)
  })
})
