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
  // Two states, so a clicked topic never shows up in the search box.
  // activeTopic wins when set; null means Trending.
  const [searchInput, setSearchInput] = useState('')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const query = activeTopic ?? searchInput

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, refetch } = usePhotoSearch(query)
  const hasInteracted = useHasInteracted()

  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

  function handleSearchInputChange(value: string) {
    setSearchInput(value)
    // Typing switches to free search, so clear the topic.
    setActiveTopic(null)
  }

  function handleSelectTopic(topic: string | null) {
    setActiveTopic(topic)
    setSearchInput('')
  }

  return (
    <main className={styles.page}>
      <SearchBar value={searchInput} onChange={handleSearchInputChange} />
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
