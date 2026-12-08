import { useEffect, useRef, useState } from 'react'
import styles from './ThemeRow.module.css'

interface ThemeRowProps {
  // The *effective* search query (PhotoSearchPage.tsx: activeTopic ??
  // searchInput) — not just whether a topic was clicked. Using this one
  // value (rather than also needing to know about free-typed text) is what
  // makes "Trending" correctly turn inactive if the visitor types a free
  // search, and correctly reactivate if they clear it — a single source of
  // truth for "what's active" instead of two different state pieces to
  // reconcile here.
  query: string
  onSelect: (topic: string | null) => void
}

interface Topic {
  label: string
  // null means "go back to the default trending feed" — our own name for
  // what Unsplash calls its landing/featured view, not borrowed wording.
  value: string | null
}

// A deliberately original set of search shortcuts, not Unsplash's own
// category list (wallpapers/nature/film/...) — same idea (recommendations
// for when you don't know what to search for), different, self-chosen words.
const TOPICS: Topic[] = [
  { label: 'Trending', value: null },
  { label: 'Nature', value: 'Nature' },
  { label: 'Architecture', value: 'Architecture' },
  { label: 'Street', value: 'Street' },
  { label: 'Minimal', value: 'Minimal' },
  { label: 'Portraits', value: 'Portraits' },
  { label: 'Textures', value: 'Textures' },
]

// Clicking a topic sets the *effective* search query (PhotoSearchPage.tsx)
// without echoing it into the visible search box — the underline here is
// the only indicator of which one is active. Reuses the exact same search
// path as typing, so the grid, the modal's prev/next, and the cache need no
// special-casing for "came from a topic" vs. "came from typing".
export function ThemeRow({ query, onSelect }: ThemeRowProps) {
  const normalizedQuery = query.trim().toLowerCase()
  const rowRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ moreLeft: false, moreRight: false })

  // The row scrolls sideways on narrow screens, with the scrollbar hidden —
  // so the only visible hint that there's more is a faded edge, and only on
  // the side(s) where there actually IS more (CSS: the mask in
  // ThemeRow.module.css). Re-checked on scroll and on window resize; when
  // everything fits (e.g. on desktop) neither edge fades.
  useEffect(() => {
    const row = rowRef.current
    if (!row) return

    function updateEdges() {
      if (!row) return
      // 1px tolerance: scroll positions can be fractional on high-DPI screens.
      const moreLeft = row.scrollLeft > 1
      const moreRight = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      // Same values → React skips the re-render, so scrolling doesn't
      // re-render on every pixel, only when an edge actually flips.
      setEdges((prev) =>
        prev.moreLeft === moreLeft && prev.moreRight === moreRight ? prev : { moreLeft, moreRight },
      )
    }

    updateEdges()
    row.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      row.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [])

  return (
    <div
      ref={rowRef}
      className={styles.row}
      data-more-left={edges.moreLeft || undefined}
      data-more-right={edges.moreRight || undefined}
    >
      {TOPICS.map((topic) => {
        const isActive = topic.value === null ? normalizedQuery === '' : topic.value.toLowerCase() === normalizedQuery
        return (
          <button
            key={topic.label}
            type="button"
            className={isActive ? `${styles.topic} ${styles.topicActive}` : styles.topic}
            aria-pressed={isActive}
            onClick={() => onSelect(topic.value)}
          >
            <span className={styles.label}>{topic.label}</span>
          </button>
        )
      })}
    </div>
  )
}
