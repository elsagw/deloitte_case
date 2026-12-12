# Limitations and what I'd do with more time

## Known limitations

- **The API key is visible in the browser.** That's also why the app isn't published: anyone
  could use up the key's 50 requests per hour.
- **Tab moves through the photos in a jumbled order.** The grid library (`masonic`) puts the
  photos in the HTML in a different order than on screen, and Tab follows the HTML.
- **No full focus trap in the modal.** Tab can still reach the page behind it.
- **Misspellings get no results.** unsplash.com suggests the right spelling, but the public API
  doesn't.
- **The arrows in an open photo stop at the last loaded photo.** Scroll the grid to load more.
- **Every 403 is treated as the rate limit.** It can also mean a key problem, but on a demo key
  it's almost always the limit.

## With more time

- Let the arrows load more photos at the end of the list.
- Fix the Tab order in the grid, with a small patch to `masonic` or a layout of my own.
- A focus trap in the modal.
- End-to-end tests in a real browser (for example Playwright) for the grid and scrolling.
- A small server for the API key (for example a Netlify Function), so the app could be published.
- Related photos under an open photo.
