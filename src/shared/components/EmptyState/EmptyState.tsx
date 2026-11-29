import styles from './EmptyState.module.css'

interface EmptyStateProps {
  query: string
}

// "No results" — deliberately calm, no illustration (style-tokens.md /
// inspiration.md: modeled on Are.na's restraint). Distinguished from
// ErrorState by icon shape, border weight, and font weight — never color
// (style-tokens.md: the app has no accent color at all).
export function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className={styles.box} role="status">
      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <line x1="12" y1="11" x2="12" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="8" r="0.75" fill="currentColor" />
      </svg>
      <p>No results for &ldquo;{query}&rdquo;</p>
      <p className={styles.hint}>Try a different search term.</p>
    </div>
  )
}
