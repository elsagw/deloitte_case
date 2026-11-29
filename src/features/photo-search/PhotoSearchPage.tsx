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
  const [query, setQuery] = useState('')
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, refetch } = usePhotoSearch(query)
  const hasInteracted = useHasInteracted()

  const photos = data?.pages.flatMap((page) => page.results) ?? []
  const errorKind = error instanceof UnsplashApiError ? error.kind : 'unknown'

  return (
    <main className={styles.page}>
      <SearchBar value={query} onChange={setQuery} />
      <ThemeRow query={query} onSelect={setQuery} />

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
