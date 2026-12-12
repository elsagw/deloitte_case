import { useState } from 'react'
import { EmptyState } from '../../shared/components/EmptyState/EmptyState'
import { ErrorState } from '../../shared/components/ErrorState/ErrorState'
import { Skeleton } from '../../shared/components/Skeleton/Skeleton'
import { useHasInteracted } from '../../shared/hooks/useHasInteracted'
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

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, refetch, isFetchNextPageError } =
    usePhotoSearch(query)
  const hasInteracted = useHasInteracted()

  const hasData = data !== undefined
  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

  // Retry only what failed: a failed next page is fetched again on its own.
  // refetch() on an infinite query would fetch every loaded page again.
  function handleRetry() {
    if (isFetchNextPageError) fetchNextPage()
    else refetch()
  }

  function handleSearch(value: string) {
    setQuery(value.trim())
  }

  function handleSelectTopic(topic: string | null) {
    setQuery(topic ?? '')
    setSearchInput('')
  }

  return (
    <main className={styles.page}>
      <SearchBar value={searchInput} onChange={setSearchInput} onSearch={handleSearch} />
      <ThemeRow query={query} onSelect={handleSelectTopic} />

      {isLoading && <Skeleton />}
      {isError && !hasData && <ErrorState kind={errorKind} onRetry={handleRetry} />}
      {hasData && photos.length === 0 && <EmptyState query={query} />}
      {photos.length > 0 && (
        <PhotoGrid
          photos={photos}
          // While a next page has failed, scrolling doesn't try again on its own
          // (that would quietly use up requests). "Try again" below decides.
          hasNextPage={Boolean(hasNextPage) && !isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          hasInteracted={hasInteracted}
          query={query}
        />
      )}
      {/* Photos already loaded stay on screen; the error goes below them. */}
      {isError && hasData && <ErrorState kind={errorKind} onRetry={handleRetry} />}
    </main>
  )
}
