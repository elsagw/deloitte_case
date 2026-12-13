# Architecture

The diagrams are drawn with [D2](https://d2lang.com) from the text files in
[`diagrams/`](./diagrams/). After editing one, run `npm run diagrams`.

## 1. How the code is organized

![How the code is organized: app/, the two features, shared/ and the Unsplash API](./media/code-organization.svg)

<sub>Source: [`diagrams/code-organization.d2`](./diagrams/code-organization.d2)</sub>


**`app/`: starts the app and wires it together**

- `App.tsx`: wraps the app in the cache, the error boundary and the router.
- `queryClient.ts`: the shared cache and its rules (5-minute cache, retry once, never on a rate
  limit).
- `AppRoutes.tsx`: decides what each URL shows: the search page, or a photo on top of it.

**`features/photo-search/`: the start page, search and the grid**

- `PhotoSearchPage.tsx`: holds the query and shows loading, no results, photos or an error.
- `SearchBar.tsx`: the search box and the magnifying glass button.
- `ThemeRow.tsx`: the topic shortcuts (Nature, Street and so on).
- `PhotoGrid.tsx`: the masonry grid. Loads the next page near the end.
- `PhotoCard.tsx`: one photo in the grid, with a link to open it and a download button.
- `usePhotoSearch.ts`: fetches the photos page by page, through the cache.
- `unsplashClient.ts`: the only file that talks to Unsplash. Adds the key and turns failures into
  three kinds of error.

**`features/photo-detail/`: an open photo**

- `PhotoModal.tsx`: the open photo, with arrows, credit and download. Reuses the grid's cached
  list.
- `usePhoto.ts`: fetches a single photo, for a shared link or a reload.

**`shared/`: building blocks both features use**

- `ErrorBoundary.tsx`: catches crashes, so the page never goes blank.
- `ErrorState.tsx`: the error box with "Try again".
- `EmptyState.tsx`: the calm "No results" message.
- `Skeleton.tsx`: gray boxes while photos load.

## 2. Searching: from a search to photos on screen

![Searching: from a search to photos on screen](./media/search-flow.svg)

<sub>Source: [`diagrams/search-flow.d2`](./diagrams/search-flow.d2)</sub>

**Scenario: a user searches for "cat".**

1. The user types "cat" and searches. **`PhotoSearchPage.tsx`** saves "cat" as the query.
2. **`usePhotoSearch.ts`** checks the cache for "cat". If "cat" was searched in the last
   5 minutes, the photos come from the cache right away.
3. Otherwise **`unsplashClient.ts`** asks Unsplash for the first 30 photos of "cat". Meanwhile
   the user sees **`Skeleton`**.
4. The photos arrive. **`PhotoGrid.tsx`** shows them, one **`PhotoCard.tsx`** each.
   - If nothing matches "cat", the user sees **`EmptyState`** instead.
   - If the request fails, the user sees **`ErrorState`** with "Try again".
5. The user scrolls down. Near the end, **`PhotoGrid.tsx`** asks **`usePhotoSearch.ts`** for the
   next 30 (the dashed arrow).
6. If that page fails, the "cat" photos already on screen stay, and **`ErrorState`** shows below
   them. "Try again" fetches only the page that failed.

## 3. Opening a photo: a modal with its own URL

![Opening a photo: a modal with its own URL](./media/open-photo.svg)

<sub>Source: [`diagrams/open-photo.d2`](./diagrams/open-photo.d2)</sub>

**Scenario 1: the user clicks a photo in the "cat" results.**

1. **`PhotoCard.tsx`** opens `/photos/<id>` and sends along that the user came from the grid
   and searched for "cat".
2. **`AppRoutes.tsx`** sees that the user came from the grid. The grid stays underneath, and
   **`PhotoModal.tsx`** opens on top.
3. **`PhotoModal.tsx`** finds the photo in the "cat" list the grid already loaded, through
   **`usePhotoSearch.ts`**. No new request is made.
4. The user presses → . **`PhotoModal.tsx`** shows the next cat photo from the same list.
5. The user presses Esc. The photo closes, and the user is back in the same place in the grid.

**Scenario 2: a friend opens a shared link, or the user reloads the page.**

1. **`AppRoutes.tsx`** sees no grid to come back to, so it shows only **`PhotoModal.tsx`**.
2. **`usePhoto.ts`** fetches just that photo. There's no list, so there are no arrows.
3. The friend presses Esc and lands on the start page.
