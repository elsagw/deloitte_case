# Photo Search

A React app for searching and browsing photos from the Unsplash API.

**Search and infinite scroll**

![Searching for photos and scrolling as more load](./docs/media/search.gif)

**Opening a photo and flipping through**

![Opening a photo, stepping to the next and previous one, and closing it](./docs/media/flip.gif)

**No results and errors**

![The calm no-results message and the error state with a Try again button](./docs/media/error.gif)

**On a phone**

![The phone layout: scrolling the topic row and opening a photo full screen](./docs/media/phone.gif)

## How the brief is answered

- **Start destination with a search bar and a grid.** Popular photos ("Trending") show right
  away, so the page is never empty. Search runs on Enter. See [design](./docs/design.md#start-page-and-grid).
- **What happens when you click a photo?** It opens on top of the grid with its own URL: you can
  share it, Back closes it, and arrow keys step through the results. See
  [tech decisions](./docs/tech-decisions.md#opening-a-photo-a-modal-with-its-own-url).
- **No images or no results?** No results gets a calm text message. Errors (offline, rate
  limit) get a box with a "Try again" button, and already loaded photos stay on screen. See
  [design](./docs/design.md#error-vs-no-results-without-color).
- **Load everything or paginate?** Paginate, with infinite scroll, 30 photos per request, kept
  well under Unsplash's 50 requests per hour. See
  [tech decisions](./docs/tech-decisions.md#load-everything-or-paginate).
- **Best practices.** React Router for navigation, TanStack Query for loading, caching, retries
  and cancelling requests in the background, code grouped by feature. See
  [architecture](./docs/architecture.md).

## Getting started

You need Node 24 and a free Unsplash access key
([create an app here](https://unsplash.com/oauth/applications)).

```sh
npm install
cp .env.example .env   # add your key to VITE_UNSPLASH_ACCESS_KEY
npm run dev
```

Run the tests with `npm test`.

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, masonic (virtualized masonry grid),
Vitest and React Testing Library. Lint, type-check, build and tests run in GitHub Actions on
every push.

## Read more

- [Architecture](./docs/architecture.md): diagrams of how the parts fit together, and where to start reading the code
- [Tech decisions](./docs/tech-decisions.md): pagination, data fetching, routing, tests and CI
- [Design](./docs/design.md): how the app looks and behaves, and why
- [Limitations](./docs/limitations.md): known limitations and what I'd do with more time
