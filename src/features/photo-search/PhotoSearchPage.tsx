import { useState } from 'react'
import { usePhotoSearch } from './api/usePhotoSearch'
import { SearchBar } from './components/SearchBar/SearchBar'

// Temporary verification view. The list/button below are stand-ins for
// PhotoGrid (masonic) and the infinite-scroll sentinel — today's job was
// proving the data flow (search bar → debounce → API → data) works end to
// end, not the final UI. Those replace this in the next step.
export function PhotoSearchPage() {
  const [query, setQuery] = useState('')
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePhotoSearch(query)

  const photos = data?.pages.flatMap((page) => page.results) ?? []

  return (
    <main>
      <SearchBar value={query} onChange={setQuery} />

      {isLoading && <p>Loading…</p>}
      {isError && <p>Error: {error instanceof Error ? error.message : 'Unknown error'}</p>}
      {!isLoading && !isError && photos.length === 0 && <p>No results.</p>}

      <ul>
        {photos.map((photo) => (
          <li key={photo.id}>{photo.alt_description ?? photo.id}</li>
        ))}
      </ul>

      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? 'Loading…' : 'Load more (temporary — scroll trigger comes later)'}
        </button>
      )}
    </main>
  )
}
