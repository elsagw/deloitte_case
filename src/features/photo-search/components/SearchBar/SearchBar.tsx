import type { ChangeEvent } from 'react'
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
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  return (
    <div className={styles.wrapper}>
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
        type="search"
        className={styles.input}
        value={value}
        onChange={handleChange}
        placeholder="Search for images"
        aria-label="Search for images"
      />
    </div>
  )
}
