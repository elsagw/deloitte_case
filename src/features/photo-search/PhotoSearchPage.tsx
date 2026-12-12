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

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, refetch } = usePhotoSearch(query)
  const hasInteracted = useHasInteracted()

  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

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
      {isError && <ErrorState kind={errorKind} onRetry={() => refetch()} />}
      {!isLoading && !isError && photos.length === 0 && <EmptyState query={query} />}
      {!isLoading && !isError && photos.length > 0 && (
        <PhotoGrid
          photos={photos}
          hasNextPage={Boolean(hasNextPage)}
          fetchNextPage={fetchNextPage}
          hasInteracted={hasInteracted}
          query={query}
        />
      )}
    </main>
  )
}
