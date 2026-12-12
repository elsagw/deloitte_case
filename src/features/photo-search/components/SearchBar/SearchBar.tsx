import type { ChangeEvent, FormEvent } from 'react'
import { useRef, useState } from 'react'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  /** Called on Enter (or the clear button), not on every keystroke. */
  onSearch: (value: string) => void
}

/**
 * A real <form>, so Enter, the mobile keyboard's search key and screen
 * readers all work without custom key handling.
 */
export function SearchBar({ value, onChange, onSearch }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // Focus ring for keyboard only. :focus-visible is always true on text inputs,
  // even after a click, so we track mousedown ourselves.
  const [showFocusRing, setShowFocusRing] = useState(false)
  const focusedViaPointerRef = useRef(false)
  // Coming back from another app or tab, the browser re-focuses the box with no
  // click. Remember that, so the ring doesn't suddenly appear.
  const leftWindowRef = useRef(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value)
    // Closes the keyboard on mobile, so the results aren't hidden behind it.
    inputRef.current?.blur()
  }

  function handleClear() {
    onChange('')
    onSearch('')
    inputRef.current?.focus()
  }

  function handlePointerDown() {
    focusedViaPointerRef.current = true
  }

  function handleFocus() {
    if (leftWindowRef.current) {
      // Back from another window: keep the ring as it was.
      leftWindowRef.current = false
      return
    }
    setShowFocusRing(!focusedViaPointerRef.current)
    focusedViaPointerRef.current = false
  }

  function handleBlur() {
    // Another app or tab took focus: leave the ring as it is.
    if (!document.hasFocus()) {
      leftWindowRef.current = true
      return
    }
    setShowFocusRing(false)
  }

  return (
    <form
      role="search"
      className={showFocusRing ? `${styles.wrapper} ${styles.wrapperFocusRing}` : styles.wrapper}
      onMouseDown={handlePointerDown}
      onSubmit={handleSubmit}
    >
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <line
          x1="21"
          y1="21"
          x2="16.65"
          y2="16.65"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <input
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        className={styles.input}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder="Search for images"
        aria-label="Search for images"
      />
      {/* Our own clear button, replacing the browser's inconsistent native
          one (see SearchBar.module.css) — only shown once there's something
          to clear. */}
      {value.length > 0 && (
        <button
          type="button"
          className={styles.clear}
          onClick={handleClear}
          aria-label="Clear search"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </form>
  )
}
