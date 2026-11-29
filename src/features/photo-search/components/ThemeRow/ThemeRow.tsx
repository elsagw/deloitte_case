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

  return (
    <div className={styles.row}>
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
            {topic.label}
          </button>
        )
      })}
    </div>
  )
}
