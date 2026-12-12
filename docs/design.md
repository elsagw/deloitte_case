# Design

How the app looks and behaves, and why.

## Inspiration

I used **unsplash.com** and **Pinterest** as inspiration for both technical and design choices.

## Color: only gray

No accent color: the photos bring the color, and the app shouldn't compete with them. All colors
are in `src/shared/styles/tokens.css`.

### Error vs. no results, without color

- **No results:** calm text only, no box or icon.
- **Error:** a light gray box with a thicker border, a warning icon and a "Try again" button.
  While it tries again, the box stays and the button says "Trying again…".

Nothing depends on color, which also works for color-blind users.

### Focus ring

It shows for keyboard users, not on a mouse click. On a photo the ring is two-toned and drawn
inside the edge, so it shows on both dark and light photos.

## Look

- **One font, Lato**, bundled with the app instead of loaded from Google.
- **Photos have sharp corners, everything clickable is rounded**, so content and controls are
  easy to tell apart.
- **The name, Photo Search,** says what it does. Unsplash doesn't want app names that sound like
  theirs.

## Start page and grid

- Search bar at the top, and popular photos ("Trending") right away, so the page is never empty.
- Masonry grid: every photo keeps its own shape. About 4 columns on desktop, 2 on tablet and 1 on
  a phone.
- Gray boxes in the shape of the grid (skeletons) while loading, so the page doesn't jump.
- Hovering a photo darkens it a little and shows a download button. On touch screens the button
  is always visible.

## The topic row

Shortcuts under the search bar (Nature, Street and so on). A topic searches without being typed
into the box, and a line marks the selected one. It uses the same search as the search bar. On
narrow screens the row scrolls sideways, with a faded edge where there's more.

## An open photo

- **Desktop:** a fixed-size white box on a dark background, with the arrows and the close button
  outside the photo. Arrow keys step through the photos; Esc or a click outside closes.
- **Phones:** the same route as a full-screen page, with ← back, the credit and download. No
  arrows, since there's no room.
- **Credit:** "Photo by *name* on *Unsplash*", both linked with `utm_source`, as Unsplash's API
  guidelines ask.
