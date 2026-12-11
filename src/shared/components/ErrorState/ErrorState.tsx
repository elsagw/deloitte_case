import type { UnsplashApiErrorKind } from '../../../features/photo-search/api/unsplashClient'
import styles from './ErrorState.module.css'

// The three API failures, plus `crash`: a bug in our own code that the
// ErrorBoundary caught. A crash gets its own message because "loading photos"
// would be wrong there. Messages stay plain on purpose: what kind of thing went
// wrong, never technical details (those go to the console only).
export type ErrorKind = UnsplashApiErrorKind | 'crash'

interface ErrorStateProps {
  kind: ErrorKind
  onRetry: () => void
}

const MESSAGES: Record<ErrorKind, string> = {
  rate_limit: "We've hit Unsplash's request limit for now. Please wait a moment and try again.",
  network: "Couldn't reach Unsplash — check your connection and try again.",
  unknown: 'Something went wrong loading photos.',
  crash: 'Something went wrong on this page. Reloading usually fixes it.',
}

// Distinguished from EmptyState by icon shape, border weight, and font
// weight — never color (docs/design.md: no accent color anywhere).
export function ErrorState({ kind, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.box} role="alert">
      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 4 L22 20 L2 20 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <line x1="12" y1="10" x2="12" y2="14.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="12" cy="17" r="0.9" fill="currentColor" />
      </svg>
      <p className={styles.message}>{MESSAGES[kind]}</p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        {kind === 'crash' ? 'Reload page' : 'Try again'}
      </button>
    </div>
  )
}
