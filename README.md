# Unsplash browser — Deloitte case

A React + TypeScript app for browsing and searching Unsplash photos. Background, requirements,
and every design/architecture decision (with reasoning) live in [`docs/`](./docs):

- [`docs/case-brief.md`](./docs/case-brief.md) — the assignment, broken into requirements, plus
  a table of likely interview questions with prepared answers
- [`docs/inspiration.md`](./docs/inspiration.md) — concrete reference sites and what we took
  from each
- [`docs/wireframe-spec.md`](./docs/wireframe-spec.md) — every screen/state and interaction
  detail
- [`docs/style-tokens.md`](./docs/style-tokens.md) — color, typography, corner-radius rules
- [`docs/tech-decisions.md`](./docs/tech-decisions.md) — pagination, virtualization, data-fetching
  architecture
- [`docs/next-steps.md`](./docs/next-steps.md) — what's done, what's left, and known limitations
- [`docs/stretch-goals.md`](./docs/stretch-goals.md) — ideas for after the base requirements are done

## Setup

```sh
npm install
cp .env.example .env   # then add your own Unsplash access key
npm run dev
```

Get a key at <https://unsplash.com/oauth/applications>.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run lint` | Run oxlint |
| `npm test` | Run the test suite (Vitest, watch mode) |
| `npm run test:run` | Run the test suite once (what CI runs) |
| `npm run preview` | Preview the production build locally |

## Stack, briefly

React 19 + Vite + TypeScript · React Router (routed modal pattern) · TanStack Query
(`useInfiniteQuery`, server-state cache) · `masonic` (virtualized masonry grid) · Vitest +
React Testing Library. Reasoning for each is in `docs/tech-decisions.md` — nothing here was a
default, each choice answers something specific the case asked for.

## Project structure

```
src/
  app/            # app shell: router, query client, top-level App component
  features/
    photo-search/   # search bar, theme row, the photo grid
    photo-detail/    # the routed photo modal
  shared/
    components/    # Skeleton, EmptyState, ErrorState — used across features
    styles/        # tokens.css — the single source of truth for design tokens
    hooks/
  test/            # shared test helpers: fake Unsplash API, test data, render with providers
```

Tests live next to the code they test (`PhotoModal.test.tsx` beside `PhotoModal.tsx`). The
testing strategy — what is tested, what isn't, and why — is in `docs/tech-decisions.md`.

Feature-based, not type-based (no single giant `components/` folder) — code that changes
together lives together.

**Status:** the base requirements from the case are built — search with a topic row, a trending
start view, a virtualized masonry grid with infinite scroll, a routed photo modal (shareable URL,
prev/next, keyboard, direct links), downloads, and distinct loading, empty, and error states.
Unit and integration tests run in CI (GitHub Actions) on every push and pull request, together
with lint, type-check, and a production build. What's left, and known limitations:
[`docs/next-steps.md`](./docs/next-steps.md).
