import { useEffect, useRef, useState } from 'react'
import styles from './ThemeRow.module.css'

interface ThemeRowProps {
  /**
   * The active search query (topic or typed text). Using this one value turns
   * "Trending" off when the visitor types, and back on when they clear it.
   */
  query: string
  onSelect: (topic: string | null) => void
}

interface Topic {
  label: string
  /** null = back to the trending feed. */
  value: string | null
}

// Our own shortcuts, not Unsplash's category list.
const TOPICS: Topic[] = [
  { label: 'Trending', value: null },
  { label: 'Nature', value: 'Nature' },
  { label: 'Architecture', value: 'Architecture' },
  { label: 'Street', value: 'Street' },
  { label: 'Minimal', value: 'Minimal' },
  { label: 'Portraits', value: 'Portraits' },
  { label: 'Textures', value: 'Textures' },
]

/**
 * A topic sets the search without writing it into the search box. It uses
 * the same search path as typing, so nothing else needs special cases.
 */
export function ThemeRow({ query, onSelect }: ThemeRowProps) {
  const normalizedQuery = query.trim().toLowerCase()
  const rowRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ moreLeft: false, moreRight: false })

  // The scrollbar is hidden, so a faded edge shows where there's more to
  // scroll. Re-checked on scroll and resize.
  useEffect(() => {
    const row = rowRef.current
    if (!row) return

    function updateEdges() {
      if (!row) return
      // 1px tolerance: scroll positions can be fractional on high-DPI screens.
      const moreLeft = row.scrollLeft > 1
      const moreRight = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      // Same values = no re-render, so it only updates when an edge flips.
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
