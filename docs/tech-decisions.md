# Tech decisions

How the app is built, and why.

## Load everything or paginate?

**Paginate, with infinite scroll.** The next page loads when you get close to the end of the
grid. The grid is also virtualized (`masonic`): only the photos on screen exist on the page, so
it doesn't get heavier the further you scroll.

The demo key allows 50 requests per hour, so the app saves requests:

- **30 photos per request**, the most the API allows.
- **Search on Enter**, not while typing (see below).
- **Results are cached for 5 minutes**, so going back to a search or opening a photo costs nothing.
- **No refetch when you come back to the tab**, which TanStack Query does by default.
- **No retry on a rate limit.** Other failures are retried once, but a used-up limit would only
  fail again.
- **If the next page fails**, the loaded photos stay and "Try again" fetches only that page.

## Search on Enter, not while typing

Search-as-you-type sends a request whenever you pause, so a slow typist searches for half-words.
With Enter, one search is always one request. The search bar is a real `<form>`, so Enter, the
phone keyboard's search key and screen readers work without extra code. The magnifying glass
searches too, or puts the cursor in the box when it's empty.

## Fetching data: TanStack Query

All Unsplash data goes through TanStack Query. It handles loading, errors, retries, caching and
the next page: the "long running operations in the background" from the brief. A request that's
no longer needed, like an old search when a new one starts, is cancelled.

No Redux: the photos live in TanStack Query's cache, and which photo is open lives in the URL.

## Opening a photo: a modal with its own URL

Clicking a photo opens it on top of the grid and changes the URL to `/photos/<id>`. The link can
be shared, Back closes the photo, and the grid stays underneath, so you don't lose your place.
It's the "background location" pattern from React Router's own examples. A shared link or a
reload shows just the photo, and closing goes to the start page. An unknown URL goes to the
start page too.

## Errors

A failed request shows `ErrorState`, with a message for the kind of error (offline, rate limit)
and a "Try again" button. Requests run even when the browser is offline (`networkMode: 'always'`),
since TanStack Query would otherwise pause them and the page would show nothing. A crash in the
code is caught by an error boundary at the top of the app, so the page never goes blank.

## The API key

The app calls Unsplash straight from the browser, so the key is visible in the Network tab. A
real app would put a small server in between. The brief asks for a front-end app, so I left that
out on purpose.

## Tests

Mostly **integration tests**: a whole page with real components, where only the network is
faked. Unit tests cover small pieces of logic: the API client, the retry rule and the error
boundary.

**What gets a test:** bugs I wouldn't notice by clicking around, like the rate limit, being
offline, the last page or searching only on Enter. To check that the tests catch bugs, I added
bugs on purpose, and each one turned at least one test red.

## CI

GitHub Actions runs lint, type-check, build and tests on every push and pull request, so the
code is checked on a clean machine, not just mine.
