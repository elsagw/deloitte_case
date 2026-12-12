import styles from './EmptyState.module.css'

interface EmptyStateProps {
  query: string
}

/**
 * Plain text, no box, so it doesn't look like an error. ErrorState is a
 * bordered box with a retry button. Never told apart by color (docs/design.md).
 */
export function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className={styles.wrapper} role="status">
      <p className={styles.headline}>No results for &ldquo;{query}&rdquo;</p>
      <p className={styles.hint}>Try a different search term.</p>
    </div>
  )
}
