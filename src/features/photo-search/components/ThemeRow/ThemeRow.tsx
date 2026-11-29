import styles from './ThemeRow.module.css'

interface ThemeRowProps {
  query: string
  onSelect: (topic: string) => void
}

// A deliberately original set of search shortcuts, not Unsplash's own
// category list (wallpapers/nature/film/...) — same idea (recommendations
// for when you don't know what to search for), different, self-chosen words.
const TOPICS = ['Nature', 'Architecture', 'Street', 'Minimal', 'Portraits', 'Textures']

// Clicking a topic just sets the search box's own text and reuses the exact
// same search path as typing it manually — no separate topic-photos
// endpoint, no separate cache shape, so the grid, the modal's prev/next,
// and everything else downstream needs zero special-casing for "came from
// a topic" vs. "came from typing".
export function ThemeRow({ query, onSelect }: ThemeRowProps) {
  const normalizedQuery = query.trim().toLowerCase()

  return (
    <div className={styles.row}>
      {TOPICS.map((topic) => {
        const isActive = topic.toLowerCase() === normalizedQuery
        return (
          <button
            key={topic}
            type="button"
            className={isActive ? `${styles.topic} ${styles.topicActive}` : styles.topic}
            aria-pressed={isActive}
            onClick={() => onSelect(topic)}
          >
            {topic}
          </button>
        )
      })}
    </div>
  )
}
