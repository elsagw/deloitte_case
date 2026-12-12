import type { UnsplashApiErrorKind } from '../../../features/photo-search/api/unsplashClient'
import styles from './ErrorState.module.css'

/**
 * The three API failures, plus `crash` (caught by ErrorBoundary), which needs
 * its own message. No technical details on screen, only in the console.
 */
export type ErrorKind = UnsplashApiErrorKind | 'crash'

interface ErrorStateProps {
  kind: ErrorKind
  onRetry: () => void
  /** True while the retry runs: the button says so and can't be clicked again. */
  isRetrying?: boolean
}

const MESSAGES: Record<ErrorKind, string> = {
  rate_limit: "We've hit Unsplash's request limit for now. Please wait a moment and try again.",
  network: "Couldn't reach Unsplash. Check your connection and try again.",
  unknown: 'Something went wrong loading photos.',
  crash: 'Something went wrong on this page. Reloading usually fixes it.',
}

/** Told apart from EmptyState by icon, border and weight, never color (docs/design.md). */
export function ErrorState({ kind, onRetry, isRetrying = false }: ErrorStateProps) {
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
      <button type="button" className={styles.retry} onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Trying again…' : kind === 'crash' ? 'Reload page' : 'Try again'}
      </button>
    </div>
  )
}
