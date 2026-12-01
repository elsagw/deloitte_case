import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

// The rounded search input from wireframe-spec.md / inspiration.md: pill
// shape, magnifying-glass icon, "Search for images" placeholder. A plain
// controlled input — debouncing is usePhotoSearch's job, not this
// component's, which keeps SearchBar trivial to test in isolation.
export function SearchBar({ value, onChange }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // CSS alone can't do "focus ring only for keyboard, never for a mouse
  // click" here: browsers treat :focus-visible as true on text inputs
  // regardless of how they were focused (verified live — a plain click
  // still showed the ring). So we track it ourselves: a mousedown right
  // before focus means this focus came from a click, not Tab.
  const [showFocusRing, setShowFocusRing] = useState(false)
  const focusedViaPointerRef = useRef(false)
  // Switching to another app/tab blurs the box, and coming back makes the
  // browser re-focus it on its own — with no mouse click before it, which
  // would otherwise read as "keyboard" and show the ring out of nowhere.
  // So a blur caused by the window losing focus is remembered, and the
  // focus that follows it keeps the ring exactly as it was before leaving.
  // (The WICG :focus-visible polyfill handles window switches the same way.)
  const leftWindowRef = useRef(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  function handleClear() {
    onChange('')
    inputRef.current?.focus()
  }

  function handlePointerDown() {
    focusedViaPointerRef.current = true
  }

  function handleFocus() {
    if (leftWindowRef.current) {
      // Returning to the window — not a new focus, keep the ring as it was.
      leftWindowRef.current = false
      return
    }
    setShowFocusRing(!focusedViaPointerRef.current)
    focusedViaPointerRef.current = false
  }

  function handleBlur() {
    // The whole window lost focus (another app or tab), not focus moving to
    // something else on the page — leave the ring state untouched.
    if (!document.hasFocus()) {
      leftWindowRef.current = true
      return
    }
    setShowFocusRing(false)
  }

  return (
    <div
      className={showFocusRing ? `${styles.wrapper} ${styles.wrapperFocusRing}` : styles.wrapper}
      onMouseDown={handlePointerDown}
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
    </div>
  )
}
