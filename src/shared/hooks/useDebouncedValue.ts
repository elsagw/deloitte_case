import { useEffect, useState } from 'react'

// Delays updating the returned value until `value` has stopped changing for
// `delayMs`. Used by the search feature to avoid firing a network request on
// every keystroke — see docs/tech-decisions.md for why that matters given
// Unsplash's demo-key rate limit.
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timeoutId)
  }, [value, delayMs])

  return debounced
}
