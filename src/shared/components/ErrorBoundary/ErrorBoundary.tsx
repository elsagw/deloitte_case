import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorState } from '../ErrorState/ErrorState'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * Catches crashes while rendering, so the page never goes blank. Must be a
 * class (React has no hook for this). Failed requests aren't caught here:
 * TanStack Query turns them into ErrorState.
 */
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
      // A reload throws away whatever state caused the crash.
      return <ErrorState kind="crash" onRetry={() => window.location.reload()} />
    }
    return this.props.children
  }
}
