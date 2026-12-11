# Architecture

How the parts of the app fit together. The diagrams are meant to be read first, then the code.
Each box is a real file, so you can open it right after.

## 1. How the code is organized

```mermaid
flowchart TB
    subgraph sgApp["app: wiring"]
        App["App.tsx<br/>QueryClientProvider + ErrorBoundary + Router"]
        Routes["AppRoutes.tsx<br/>routes + routed modal"]
        QC["queryClient.ts<br/>shared cache, 5 min staleTime<br/>no retry on rate limit"]
    end

    subgraph sgSearch["features: photo-search"]
        Page["PhotoSearchPage"]
        UI["SearchBar · ThemeRow<br/>PhotoGrid · PhotoCard"]
        Hook["usePhotoSearch"]
        Client["unsplashClient<br/>the only file that calls Unsplash"]
    end

    subgraph sgDetail["features: photo-detail"]
        Modal["PhotoModal"]
        PhotoHook["usePhoto"]
    end

    subgraph sgShared["shared: used by both features"]
        States["Skeleton · EmptyState · ErrorState<br/>ErrorBoundary"]
        Hooks["useDebouncedValue · useHasInteracted"]
    end

    App --> QC
    App --> States
    App --> Routes
    Routes --> Page
    Routes --> Modal
    Page --> UI
    Page --> Hook
    Modal --> Hook
    Modal --> PhotoHook
    Hook --> Client
    PhotoHook --> Client
    Client --> API[("Unsplash API")]
    Page --> States
    Modal --> States
    Hook --> Hooks
```

**Why this split:** code is grouped by *feature* (search, photo detail), not by type
(all components in one folder, all hooks in another). Everything that belongs to searching lives
in one place. `shared/` only holds things that more than one feature uses, and `app/` only wires
things together. This is a common way to structure React apps, because a feature can be read,
changed or removed without hunting through the whole project.

All network calls go through **one file**, `unsplashClient.ts`. Components never call `fetch`
themselves. That keeps API details (the key, error types, pagination) in one place.

## 2. Searching: from keystroke to photos on screen

```mermaid
flowchart LR
    User(["User types<br/>or clicks a topic"])
    Page["PhotoSearchPage<br/>query = activeTopic ?? searchInput"]
    Debounce["useDebouncedValue<br/>waits 400 ms"]
    Query["usePhotoSearch<br/>useInfiniteQuery<br/>key: ['photos', query]"]
    Cache{"In cache and<br/>younger than 5 min?"}
    Client["unsplashClient"]
    Trending["listPhotos<br/>GET /photos"]
    Search["searchPhotos<br/>GET /search/photos"]
    Result{"Result"}
    Skeleton["Skeleton"]
    Error["ErrorState<br/>+ Try again"]
    Empty["EmptyState"]
    Grid["PhotoGrid<br/>virtualized masonry"]
    Card["PhotoCard"]

    User --> Page --> Debounce --> Query --> Cache
    Cache -- yes --> Result
    Cache -- no --> Client
    Client -- "empty query" --> Trending
    Client -- "has query" --> Search
    Trending --> Result
    Search --> Result
    Result -- loading --> Skeleton
    Result -- error --> Error
    Result -- "0 photos" --> Empty
    Result -- photos --> Grid --> Card
    Grid -. "near the end:<br/>fetchNextPage" .-> Query
```

What to notice:

- **One hook for both trending and search.** An empty query shows popular photos, a real query
  searches. The grid never needs to know which one it got.
- **The rate limit shapes the flow.** The 400 ms wait, the 5-minute cache and 30 photos per
  request all exist to stay under Unsplash's 50 requests per hour (see
  [tech-decisions.md](./tech-decisions.md)).
- **Errors are typed.** `unsplashClient` throws an `UnsplashApiError` with a `kind`
  (`rate_limit`, `network`, `unknown`), so `ErrorState` can show the right message without
  reading error strings.
- **The dotted arrow is infinite scroll.** When the grid gets close to its last photo, it asks
  the same query for the next page.

## 3. Opening a photo: a modal with its own URL

```mermaid
flowchart TB
    Click(["Click a PhotoCard"])
    Link["Link to /photos/:id<br/>state: backgroundLocation + query"]
    Direct(["Open a shared link<br/>/photos/:id directly"])
    Routes{"AppRoutes:<br/>backgroundLocation set?"}
    Both["Grid stays underneath<br/>+ PhotoModal on top"]
    Alone["Only PhotoModal"]
    HasQuery{"PhotoModal:<br/>query in state?"}
    Reuse["usePhotoSearch(query)<br/>reads the SAME cache as the grid<br/>→ no new request, prev/next work"]
    Fetch["usePhoto(id)<br/>GET /photos/:id<br/>→ no prev/next"]

    Click --> Link --> Routes
    Direct --> Routes
    Routes -- yes --> Both --> HasQuery
    Routes -- no --> Alone --> HasQuery
    HasQuery -- yes --> Reuse
    HasQuery -- no --> Fetch
```

What to notice:

- **The URL is the state.** Which photo is open lives in the URL, so the link can be shared and
  the back button closes the photo. There is no global store (no Redux).
- **The modal and the grid share the cache.** The card passes along the search query it was
  opened from. The modal calls `usePhotoSearch` with the same query, which means the same cache
  key, so it gets the list the grid already has. That's how the arrows step through photos
  without any extra request.
- **A direct link still works.** Without that context, the modal fetches just that one photo
  and closing goes to the start page.

## Suggested reading order

If you want to walk through the code after the diagrams:

1. [`src/app/App.tsx`](../src/app/App.tsx) and [`queryClient.ts`](../src/app/queryClient.ts):
   what wraps the app.
2. [`src/app/AppRoutes.tsx`](../src/app/AppRoutes.tsx): the two routes and the routed modal.
3. [`PhotoSearchPage.tsx`](../src/features/photo-search/PhotoSearchPage.tsx): the start page and
   its loading, error and empty states.
4. [`usePhotoSearch.ts`](../src/features/photo-search/api/usePhotoSearch.ts) →
   [`unsplashClient.ts`](../src/features/photo-search/api/unsplashClient.ts): how data is
   fetched.
5. [`PhotoGrid.tsx`](../src/features/photo-search/components/PhotoGrid/PhotoGrid.tsx): the
   virtualized grid and infinite scroll.
6. [`PhotoModal.tsx`](../src/features/photo-detail/components/PhotoModal/PhotoModal.tsx): the
   modal, prev/next and download.
