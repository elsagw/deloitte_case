import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SearchBar } from './SearchBar'
import styles from './SearchBar.module.css'

// Only the focus ring is tested here — it's custom logic (CSS :focus-visible
// can't do it for text inputs, see SearchBar.tsx) and it's the one behavior
// you would NOT notice by clicking around with a mouse. Typing and the clear
// button are covered by the PhotoSearchPage integration tests instead.

// SearchBar is controlled — wrap it in real state, as PhotoSearchPage does.
function ControlledSearchBar() {
  const [value, setValue] = useState('')
  return (
    <>
      <button type="button">Before</button>
      <SearchBar value={value} onChange={setValue} />
    </>
  )
}

function getWrapper() {
  // The ring is drawn on the pill-shaped wrapper, not on the <input> itself.
  return screen.getByRole('searchbox', { name: /search for images/i }).parentElement!
}

describe('SearchBar focus ring', () => {
  it('shows when the search box is reached with the keyboard (Tab)', async () => {
    const user = userEvent.setup()
    render(<ControlledSearchBar />)

    await user.tab() // → "Before" button
    await user.tab() // → search box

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
})
