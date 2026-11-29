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
  // Two separate pieces of state, not one — the box shows exactly what was
  // typed, and a clicked topic never gets echoed into it. The actual photos
  // shown (and what the modal's prev/next reuses) are driven by whichever
  // one is "active": `activeTopic` if a topic was clicked, otherwise
  // whatever's typed. `activeTopic: null` is the default/"Trending" state.
  const [searchInput, setSearchInput] = useState('')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const query = activeTopic ?? searchInput

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, refetch } = usePhotoSearch(query)
  const hasInteracted = useHasInteracted()

  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

  function handleSearchInputChange(value: string) {
    setSearchInput(value)
    // Typing is a deliberate "I want free text search now" action — it
    // deactivates whatever topic was selected, same as clicking a topic
    // deactivates whatever was typed.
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
