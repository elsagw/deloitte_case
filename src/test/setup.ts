// Runs once before every test file. Adds the jest-dom matchers (e.g. toBeInTheDocument())
// on top of Vitest's built-in `expect`, so tests read naturally.
// The `/vitest` entry point specifically (not the plain `@testing-library/jest-dom`
// import) is what makes TypeScript recognize the matchers on Vitest's `expect` type —
// the plain import only augments Jest's types.
import '@testing-library/jest-dom/vitest'
