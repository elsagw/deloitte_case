# Architecture

How the parts of the app fit together. The diagrams are meant to be read first, then the code.
Each box is a real file, so you can open it right after.

The diagrams are drawn with [D2](https://d2lang.com). Each one is a small text file in
[`diagrams/`](./diagrams/), and the pictures in `media/` are made from those files. To change a
diagram, edit its `.d2` file and run `npm run diagrams` (needs D2: `brew install d2`).

## 1. How the code is organized

![How the code is organized: app/, the two features, shared/ and the Unsplash API](./media/code-organization.svg)

<sub>Source: [`diagrams/code-organization.d2`](./diagrams/code-organization.d2)</sub>

**How to read it:** a solid arrow means "renders or calls". A dashed arrow means "uses
something from `shared/`", and it points at the exact file that's used.

**Why this split:** code is grouped by *feature* (search, photo detail), not by type
(all components in one folder, all hooks in another). Everything that belongs to searching lives
in one place. `shared/` holds building blocks that aren't tied to one feature, and `app/` only wires
things together. This is a common way to structure React apps, because a feature can be read,
changed or removed without hunting through the whole project.

The router is React Router's `BrowserRouter`, which uses normal URLs like `/photos/abc` (the
alternative, `HashRouter`, gives `/#/photos/abc`). Clean URLs are what make an open photo a
shareable link and let the back button close it (see diagram 3).

There are two safety nets for errors, and they catch different things. A failed request to
Unsplash is handled by TanStack Query, and the page shows `ErrorState` with the matching message.
`ErrorBoundary` only catches bugs that crash React while drawing the page. It shows the same error
box with its own `crash` message and a "Reload page" button. All messages say what kind of thing
went wrong in plain words, never technical details like error text or file names. Those go to the
console only, so nothing about how the app is built is shown to visitors.

All network calls go through **one file**, `unsplashClient.ts`. Components never call `fetch`
themselves. That keeps API details (the key, error types, pagination) in one place.

## 2. Searching: from Enter to photos on screen

![Searching: from Enter to photos on screen](./media/search-flow.svg)

<sub>Source: [`diagrams/search-flow.d2`](./diagrams/search-flow.d2)</sub>

What to notice:

- **One hook for both trending and search.** An empty query shows popular photos, a real query
  searches. The grid never needs to know which one it got.
- **The rate limit shapes the flow.** Searching on Enter, the 5-minute cache and 30 photos per
  request all exist to stay under Unsplash's 50 requests per hour (see
  [tech-decisions.md](./tech-decisions.md)).
- **Errors are typed.** `unsplashClient` throws an `UnsplashApiError` with a `kind`
  (`rate_limit`, `network`, `unknown`), so `ErrorState` can show the right message without
  reading error strings.
- **The dotted arrow is infinite scroll.** When the grid gets close to its last photo, it asks
  the same query for the next page.
- **Two kinds of error.** If the first page fails there's nothing to show, so `ErrorState` takes
  the grid's place. If a later page fails, the photos already loaded stay and the error shows
  below them. Scrolling stops loading until "Try again", which fetches only the failed page.
- **Requests that aren't needed are cancelled.** A new search before the old one has answered
  cancels the old request (TanStack Query's abort `signal`, passed on to `fetch`).

## 3. Opening a photo: a modal with its own URL

![Opening a photo: a modal with its own URL](./media/open-photo.svg)

<sub>Source: [`diagrams/open-photo.d2`](./diagrams/open-photo.d2)</sub>

What to notice:

- **The URL is the state.** Which photo is open lives in the URL, so the link can be shared and
  the back button closes the photo. There is no global store (no Redux).
- **The modal and the grid share the cache.** The card passes along the search query it was
  opened from. The modal calls `usePhotoSearch` with the same query, which means the same cache
  key, so it gets the list the grid already has. That's how the arrows step through photos
  without any extra request.
- **A direct link still works.** Without that context, the modal fetches just that one photo
  and closing goes to the start page.
- **A reload acts like a direct link.** The browser keeps router state across a reload (which
  search the photo was opened from), but the cache is gone. So `main.tsx` clears that state on
  startup: after a reload only the photo shows, and closing goes to the start page.
- **If the photo isn't in the list** (for example the list failed to load), the modal fetches it
  on its own instead of saying it can't be found.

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
