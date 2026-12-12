# Tech decisions

How the app is built, and why.

## Load everything or paginate?

**Paginate, with infinite scroll.** The Unsplash API already splits results into pages, so
fetching everything at once would be slow and pointless. The next page loads automatically when
the grid gets close to the last photos it has (`masonic`'s `useInfiniteLoader`).

The Unsplash demo key only allows 50 requests per hour, so I keep the number of requests down:

- **30 photos per request**, the most the API allows.
- **Search starts on Enter**, not while typing. One search is always one request (see below).
- **Everything fetched is kept for 5 minutes.** Going back to a search you already made, or
  opening a photo, doesn't make a new request.
- **No new fetch when you come back to the tab.** TanStack Query does that by default, and for
  the infinite grid it means one request per loaded page, for photos that rarely change. So it's
  turned off (`refetchOnWindowFocus: false`).
- **If the limit runs out**, a clear error message with a "Try again" button shows up, instead
  of a crash or an empty page.
- **If the next page fails while scrolling**, the photos you already see stay, and the error
  shows below them. Scrolling doesn't quietly try again; "Try again" fetches only the page that
  failed. (`refetch()` on an infinite query would fetch every loaded page again.)
- **No automatic second try when the limit has run out.** A failed request is normally tried
  once more, since a short network hiccup often fixes itself. But if the limit is used up,
  asking again just gives the same error and wastes one more request. So that case skips the
  second try. Not retrying "you're not allowed" errors is common practice.

## Search on Enter, not while typing

The assignment asks for a search bar, not for search-as-you-type, so this was my choice.

- **One search, one request.** Searching while typing usually waits for a short pause (called
  debounce, often 300–500 ms). But it depends on how fast you type: someone who pauses
  mid-word sends a search for half a word that nobody asked for. With Enter, the number of
  requests doesn't depend on typing speed, which matters with 50 requests per hour.
- **The photos only change when you ask for it**, not while you're still typing.
- **A real `<form role="search">`.** Enter, the search key on a phone's keyboard and screen
  readers all work without custom key handling. After a search the box loses focus, so the
  phone's keyboard closes and the photos are visible.
- **Simpler code.** No timer, and topics no longer wait 400 ms: a click searches right away.
- **The magnifying glass searches too**, through the same code as Enter. It's a real `<button>`,
  so screen readers find it. It isn't a submit button: with an empty box it puts the cursor in
  the box instead of searching. Tab skips it (`tabIndex={-1}`), so the search box is the first
  thing Tab reaches; keyboard users search with Enter anyway.
- **The trade-off:** one extra key press, and no results while you type. Both are common;
  search-as-you-type fits better when requests are cheap.

## If something crashes

If a part of the page crashes while it's being drawn, React normally removes the whole app and
you get a blank white page. To avoid that, the app is wrapped in an **error boundary**. It
catches the crash and shows the normal error box with a "Try again" button, which reloads the
page. React recommends having at least one of these, at the top of the app.

## Only the photos you can see are on the page

The grid is **virtualized** (the `masonic` library). Only the cards on screen, plus a small
margin, actually exist on the page. Scroll past a card and it's removed. Otherwise the page would
get heavier and heavier the further you scroll.

So the answer to the case's question is really two things: I **fetch** one page at a time, and
I **render** only what's visible.

## Fetching data: TanStack Query

All data from Unsplash goes through TanStack Query (`useInfiniteQuery`). It handles loading,
errors, retries, caching and fetching the next page. That's what the case calls "long running
operations in the background", and I don't have to build it myself.

**Cancelling.** TanStack Query gives every fetch an abort `signal`, and the API client passes it
on to `fetch`. When an answer is no longer needed, for example a new search starts before the
old one has answered, or the photo modal closes before its photo has loaded, the request is
cancelled. A cancelled request isn't shown as "check your connection". To be honest about the
effect: a request that has already been sent still counts against the rate limit. The gain is
that old answers aren't handled and the browser doesn't wait for them. The download-tracking
call is never cancelled, since every download should be counted for the photographer.

No Redux or similar. No state is shared across different parts of the app in a way that would
need it. The photos live in TanStack Query, and which photo is open lives in the URL.

## Opening a photo: a modal with its own URL

Clicking a photo opens it on top of the grid, but the URL changes to `/photos/<id>`. That means:

- you can share the link, and it works when opened directly
- the back button closes the photo
- the grid stays underneath, so you end up exactly where you were when you close it

Technically it's the "background location" pattern from React Router's own examples: the grid
renders with the old location and the photo with the new one.

On phones the same thing shows as a full-screen page instead (see `design.md`). It's still the
same route, just different CSS, so you don't lose your place in the grid.

## The API key

The app talks to Unsplash directly from the browser, so the key is visible in the browser's
Network tab. In a real app the requests would go through a small server of its own that keeps
the key secret. The assignment is a front-end app, so I left that out on purpose. It's also why
the app isn't published anywhere (see `limitations.md`).

## Tests

The focus is on **integration tests**: a whole page with real components, where only the network
is faked. They show that the pieces work together, the same way a user uses the app. Unit tests
are for small pieces of logic that are easier to test on their own: the API client, the retry
rule and the error boundary (a crash can't be triggered by clicking around).

**What gets a test:** would I notice the bug right away just by clicking around? Then no test.
Otherwise, yes. That's why there are tests for things like the rate limit, being offline, the
last page, typing only searching on Enter, and the focus ring, but not for a photo opening when
you click it.

**What's faked:**

- **The network.** Tests should never call the real Unsplash. There's the 50-request limit,
  and a test that depends on an outside service can break for reasons that have nothing to do
  with the code.
- **The masonry grid** in the page tests. It measures real layout, which the test environment
  (jsdom) can't do. The page tests are about the data flow, so the grid is swapped for a plain
  list.

To check that the tests actually catch bugs, I added bugs on purpose (like searching on every
key press instead of on Enter). Every bug turned at least one test red.

## CI

GitHub Actions runs lint, type-check, build and tests on every push and pull request
(`.github/workflows/ci.yml`). That way you know the code works on a clean machine, not just on
mine.

- `npm ci` instead of `npm install`, so the exact same versions get installed every time.
- The workflow can only read the repo, not write to it (`permissions: contents: read`).
- A new push cancels the previous run, since only the latest one matters.
- No Unsplash key is needed in CI, because the tests fake the network.
- Lint (oxlint) checks the two React hook rules: hooks are always called in the same order
  (`rules-of-hooks`), and every `useEffect` lists what it depends on (`exhaustive-deps`). The
  second one catches a common React bug: an effect that keeps using an old value. Where an
  effect needs the latest value without depending on it (the modal's keyboard handler), it uses
  React's `useEffectEvent` instead of switching the rule off.

## Diagrams: D2

The diagrams in `architecture.md` are drawn with [D2](https://d2lang.com), not Mermaid. I tried
Mermaid first, but it couldn't place the two features side by side, and the arrows ended up
crossing each other. D2 handles groups inside groups better, so the pictures are easier to read.

- Each diagram is a text file in `docs/diagrams/`. Changes show up in git like any code change.
- `npm run diagrams` turns them into `.svg` pictures in `docs/media/`. Both the text file and the
  picture are committed, so GitHub can show the picture and nobody needs D2 just to read the docs.
- The catch: after editing a `.d2` file you have to run the command, or the picture shows the
  old version.
- Every diagram stays on one level: each box is a file, and each arrow goes to the file it
  actually uses. This follows the C4 model's advice to not mix levels in one diagram.

## Code comments

Comments explain *why* the code looks the way it does (the rate limit, the routed modal), not
*what* it does. The code already shows the what. They are kept short, one or two sentences,
and left out where a good name already says enough. Longer reasoning belongs in these docs.

Two formats, depending on where the comment is:

- **`/** ... */` (JSDoc) on everything that is exported**, and on props and interface fields.
  Editors show these comments when you hover over the name, in any file that uses it. A `//`
  comment is only visible in the file where it is written.
- **`//` for everything inside a function or file**: constants, internal helpers and notes on a
  single line.
- **No `@param {string}` / `@returns` type tags.** TypeScript already knows the types, so the tags
  would only repeat them and could get out of date. Plain text is enough (TSDoc style).
