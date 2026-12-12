# Architecture

How the parts fit together. Read the diagrams first, then the code: every box is a real file.

The diagrams are drawn with [D2](https://d2lang.com) from the text files in
[`diagrams/`](./diagrams/). After editing one, run `npm run diagrams`.

## 1. How the code is organized

![How the code is organized: app/, the two features, shared/ and the Unsplash API](./media/code-organization.svg)

<sub>Source: [`diagrams/code-organization.d2`](./diagrams/code-organization.d2)</sub>

Each box is a file. Plain building blocks like icons are left out.
**Solid arrow:** renders or calls. **Dashed arrow:** uses something from `shared/`.

Code is grouped by **feature** (search, photo detail), not by type, so a feature can be read or
changed in one place. `shared/` holds building blocks both features use, and `app/` wires it all
together. All network calls go through one file, `unsplashClient.ts`.

## 2. Searching: from Enter to photos on screen

![Searching: from Enter to photos on screen](./media/search-flow.svg)

<sub>Source: [`diagrams/search-flow.d2`](./diagrams/search-flow.d2)</sub>

- **One hook for trending and search.** An empty query shows popular photos. The grid doesn't
  need to know which one it got.
- **Two kinds of error.** If the first page fails, `ErrorState` takes the grid's place. If a later
  page fails, the photos stay and the error shows below them.
- **The dashed arrow is infinite scroll:** near the end, the grid asks for the next page.

## 3. Opening a photo: a modal with its own URL

![Opening a photo: a modal with its own URL](./media/open-photo.svg)

<sub>Source: [`diagrams/open-photo.d2`](./diagrams/open-photo.d2)</sub>

- **The URL is the state.** The link can be shared, and Back closes the photo.
- **The modal reuses the grid's cache.** Same query, same cache key, so the arrows need no new
  requests.
- **A shared link or a reload** has no list, so the modal fetches just that photo, and closing
  goes to the start page.

## Suggested reading order

1. [`src/app/App.tsx`](../src/app/App.tsx) and [`queryClient.ts`](../src/app/queryClient.ts):
   what wraps the app.
2. [`src/app/AppRoutes.tsx`](../src/app/AppRoutes.tsx): the routes and the routed modal.
3. [`PhotoSearchPage.tsx`](../src/features/photo-search/PhotoSearchPage.tsx): the start page and
   its states.
4. [`usePhotoSearch.ts`](../src/features/photo-search/api/usePhotoSearch.ts) →
   [`unsplashClient.ts`](../src/features/photo-search/api/unsplashClient.ts): how data is fetched.
5. [`PhotoGrid.tsx`](../src/features/photo-search/components/PhotoGrid/PhotoGrid.tsx): the grid
   and infinite scroll.
6. [`PhotoModal.tsx`](../src/features/photo-detail/components/PhotoModal/PhotoModal.tsx): the
   open photo.
