# Photo Search

A React app for searching and browsing photos from the Unsplash API.

[gif när du söker på en bild]

[gif när du öppnar en bild]

[gif när det inte blir några träffar]

[gif på telefon]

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

- [Tech decisions](./docs/tech-decisions.md): pagination, data fetching, routing, tests and CI
- [Design](./docs/design.md): how the app looks and behaves, and why
- [Limitations](./docs/limitations.md): known limitations and what I'd do with more time
