import { useState } from 'react'
import { EmptyState } from '../../shared/components/EmptyState/EmptyState'
import { ErrorState } from '../../shared/components/ErrorState/ErrorState'
import type { ErrorKind } from '../../shared/components/ErrorState/ErrorState'
import { Skeleton } from '../../shared/components/Skeleton/Skeleton'
import { usePhotoSearch } from './api/usePhotoSearch'
import { UnsplashApiError } from './api/unsplashClient'
import { PhotoGrid } from './components/PhotoGrid/PhotoGrid'
import { SearchBar } from './components/SearchBar/SearchBar'
import { ThemeRow } from './components/ThemeRow/ThemeRow'
import styles from './PhotoSearchPage.module.css'

export function PhotoSearchPage() {
  // What's in the box vs. what's been searched: the photos only change on
  // Enter or a topic click, and a clicked topic is never written into the box.
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  // Which error the first page had, while "Try again" runs. TanStack clears
  // the error during the retry, so without this the box would vanish and a
  // skeleton flash by: it looked like nothing happened.
  const [retryingKind, setRetryingKind] = useState<ErrorKind | null>(null)

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    refetch,
    isFetchingNextPage,
    isFetchNextPageError,
  } = usePhotoSearch(query)

  const hasData = data !== undefined
  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

  const isRetryingFirstPage = retryingKind !== null && !hasData

  // Retry only what failed: a failed next page is fetched again on its own.
  // refetch() on an infinite query would fetch every loaded page again.
  function handleRetry() {
    if (isFetchNextPageError) {
      fetchNextPage()
    } else {
      setRetryingKind(errorKind)
      refetch().finally(() => setRetryingKind(null))
    }
  }

  function handleSearch(value: string) {
    setRetryingKind(null)
    setQuery(value.trim())
  }

  function handleSelectTopic(topic: string | null) {
    setRetryingKind(null)
    setQuery(topic ?? '')
    setSearchInput('')
  }

  return (
    <main className={styles.page}>
      <SearchBar value={searchInput} onChange={setSearchInput} onSearch={handleSearch} />
      <ThemeRow query={query} onSelect={handleSelectTopic} />

      {isLoading && !isRetryingFirstPage && <Skeleton />}
      {(isError || isRetryingFirstPage) && !hasData && (
        <ErrorState
          kind={retryingKind ?? errorKind}
          onRetry={handleRetry}
          isRetrying={isRetryingFirstPage}
        />
      )}
      {hasData && photos.length === 0 && <EmptyState query={query} />}
      {photos.length > 0 && (
        <PhotoGrid
          // A new grid per query: masonic caches each photo's position by
          // index, so a shorter cached list in the same grid could crash it.
          key={query}
          photos={photos}
          // While a next page has failed, scrolling doesn't try again on its own
          // (that would quietly use up requests). "Try again" below decides.
          hasNextPage={Boolean(hasNextPage) && !isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          query={query}
        />
      )}
      {/* Photos already loaded stay on screen; the error goes below them. */}
      {isError && hasData && (
        <ErrorState kind={errorKind} onRetry={handleRetry} isRetrying={isFetchingNextPage} />
      )}
    </main>
  )
}
