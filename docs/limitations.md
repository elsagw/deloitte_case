# Limitations and what I'd do with more time

## Known limitations

- **The API key is visible in the browser.** The app calls Unsplash directly, so the key can be
  seen in the Network tab. In a real app the requests would go through a server of its own. See
  `tech-decisions.md`.
- **The app isn't published.** If it were online, anyone could use the key, and the limit of 50
  requests per hour could run out quickly.
- **Tab moves through the photos in a jumbled order.** Every photo can be reached with Tab, but
  not from top left onwards: it can start in the middle of the grid. The grid library
  (`masonic`) puts the photos in the page's HTML in a different order than they appear on
  screen, and Tab follows the HTML. It's a gap in the library (latest version, 4.1.0), not
  something the app's own code can change.
- **No full focus trap in the modal.** Focus moves into the modal when it opens and Esc closes
  it, but with Tab you can still end up behind it.
- **Misspellings get no results.** unsplash.com suggests the right spelling, but the public API
  doesn't. I tested "montian": 3 results on unsplash.com, 0 from the API. That's a limitation of
  the API, not the app.
- **The arrows in the open photo stop at the last loaded photo.** The arrows only move through
  photos that have already been fetched. They don't fetch the next page when you reach the end.
  Scroll down in the grid and more photos show up, then the arrows can go further.
- **Every 403 error is treated as "the limit ran out".** Unsplash also sends 403 for some key
  problems. But with a demo key, a used-up limit is by far the most common reason, so the app
  shows that message. This was a choice I made on purpose, and it's noted in the code.

## With more time

- **Let the arrows fetch more photos** when you reach the end of what's loaded.
- **Fix the Tab order in the grid**, by patching `masonic` with `patch-package` so it puts the
  photos in the HTML in their real order (a few lines), or by replacing it with a layout of my own.
- **A focus trap in the modal**, so Tab only moves between the controls inside it.
- **End-to-end tests in a real browser** (for example Playwright) for the grid and scrolling,
  which the current test environment can't measure.
- **A small server for the API key** (for example a Netlify Function). Then the app could be
  published without the key being visible.
- **Related photos under an open photo**, and a top row that stays put while you scroll, like on
  unsplash.com. That needs an extra API request per photo.
