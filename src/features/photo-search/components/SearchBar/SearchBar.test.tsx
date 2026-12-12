import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SearchBar } from './SearchBar'
import styles from './SearchBar.module.css'

// Typing, Enter and the clear button are covered by the PhotoSearchPage
// integration tests. This file covers what you would NOT notice by clicking
// around: the magnifying glass with an empty box, and the custom focus ring
// (CSS :focus-visible can't do it for text inputs, see SearchBar.tsx).

// SearchBar is controlled — wrap it in real state, as PhotoSearchPage does.
function ControlledSearchBar() {
  const [value, setValue] = useState('')
  return (
    <>
      <button type="button">Before</button>
      <SearchBar value={value} onChange={setValue} onSearch={() => {}} />
    </>
  )
}

function getWrapper() {
  // The ring is drawn on the pill-shaped wrapper, not on the <input> itself.
  return screen.getByRole('searchbox', { name: /search for images/i }).parentElement!
}

describe('SearchBar magnifying glass', () => {
  // With an empty box the glass must move the cursor into the box, not
  // search (which would show Trending). Easy to break, e.g. with type="submit".
  it('with an empty box, puts the cursor in the box instead of searching', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<SearchBar value="" onChange={() => {}} onSearch={onSearch} />)

    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(onSearch).not.toHaveBeenCalled()
  })
})

describe('SearchBar focus ring', () => {
  it('shows when the search box is reached with the keyboard (Tab)', async () => {
    const user = userEvent.setup()
    render(<ControlledSearchBar />)

    await user.tab() // → "Before" button
    await user.tab() // → search box (the magnifying glass is skipped)

    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(getWrapper()).toHaveClass(styles.wrapperFocusRing)
  })

  it('does not show when the search box is clicked with the mouse', async () => {
    const user = userEvent.setup()
    render(<ControlledSearchBar />)

    await user.click(screen.getByRole('searchbox'))

    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(getWrapper()).not.toHaveClass(styles.wrapperFocusRing)
  })

  // The "was it a click?" flag must reset after each focus — otherwise one
  // earlier mouse click would hide the ring for all later keyboard visits.
  it('shows again on a later keyboard visit after an earlier mouse click', async () => {
    const user = userEvent.setup()
    render(<ControlledSearchBar />)

    await user.click(screen.getByRole('searchbox'))
    await user.tab({ shift: true }) // leave, back to "Before"
    expect(getWrapper()).not.toHaveClass(styles.wrapperFocusRing)

    await user.tab() // return with the keyboard
    expect(getWrapper()).toHaveClass(styles.wrapperFocusRing)
  })

  // Regression: leaving the page (another app/tab) and coming back made the
  // browser re-focus the search box on its own — no mouse click before it,
  // so the ring appeared as if Tab had been pressed. Coming back must leave
  // the ring exactly as it was before you left, in both directions.
  describe('when leaving the window and coming back', () => {
    function leaveAndReturnToWindow() {
      const searchBox = screen.getByRole('searchbox')
      const hasFocus = vi.spyOn(document, 'hasFocus')
      hasFocus.mockReturnValue(false) // the window itself lost focus
      fireEvent.blur(searchBox)
      hasFocus.mockReturnValue(true) // back again — browser re-focuses the box
      fireEvent.focus(searchBox)
      hasFocus.mockRestore()
    }

    it('stays hidden if the box was clicked with the mouse', async () => {
      const user = userEvent.setup()
      render(<ControlledSearchBar />)
      await user.click(screen.getByRole('searchbox'))

      leaveAndReturnToWindow()

      expect(getWrapper()).not.toHaveClass(styles.wrapperFocusRing)
    })

    it('stays visible if the box was reached with the keyboard', async () => {
      const user = userEvent.setup()
      render(<ControlledSearchBar />)
      await user.tab()
      await user.tab()

      leaveAndReturnToWindow()

      expect(getWrapper()).toHaveClass(styles.wrapperFocusRing)
    })
  })
})
