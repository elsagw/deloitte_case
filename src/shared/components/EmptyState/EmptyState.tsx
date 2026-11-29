import styles from './EmptyState.module.css'

interface EmptyStateProps {
  query: string
}

// "No results" — no box, no icon, just confident typography standing
// directly on the page where the grid would be (chosen over a bordered
// card with an info-circle icon, which read as generic). Distinguished
// from ErrorState by *presence* now, not just icon/weight: this is plain
// text, ErrorState is a bordered, actionable box with a retry button —
// still never by color (style-tokens.md: the app has no accent color).
export function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className={styles.wrapper} role="status">
      <p className={styles.headline}>No results for &ldquo;{query}&rdquo;</p>
      <p className={styles.hint}>Try a different search term.</p>
    </div>
  )
}
