import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorState } from '../ErrorState/ErrorState'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

// Catches a crash while React is drawing the page. Without this, one
// unexpected error anywhere unmounts the whole app and leaves a blank white
// page. With it, the visitor sees the normal error box and can reload.
//
// It has to be a class: React has no hook version of an error boundary.
// It does NOT catch failed requests — TanStack Query already turns those
// into the ErrorState shown on the page.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // A real app would send this to an error-tracking service.
    console.error(error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      // A full reload is the simplest safe reset: whatever state caused the
      // crash is thrown away.
      return <ErrorState kind="unknown" onRetry={() => window.location.reload()} />
    }
    return this.props.children
  }
}
