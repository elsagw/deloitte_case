# Design

How the app looks and behaves, and why.

## Inspiration

- **unsplash.com.** The same problem, built by the same company as the API, so I started there:
  search bar and grid right away with no landing page, a masonry grid, photos opening on top of
  the grid with their own URL, and a topic row under the search bar.
- **Are.na and Cosmos.** How to keep things simple and calm. That's where the quiet "no results"
  state comes from, and the topic row as plain text with a line under the selected word instead
  of boxed buttons.

I didn't copy Unsplash straight off. The topic words are my own, and I left out their extra
features (sign-in, filters and so on).

## Color: only gray

No accent color at all. The photos bring all the color, and the rest of the app shouldn't
compete with them. All colors live in `src/shared/styles/tokens.css`.

| | Color |
|---|---|
| Text | `#121212` |
| Background | `#FAFAF9` |
| Gray text | `#6B6B6B` |
| Lines | `#E2E2E0` |

### Error vs. no results, without color

Since nothing can be red, the difference has to show in other ways:

- **No results:** just text. A heading with the search word and a calm line below it. No box
  and no icon.
- **Error** (network, rate limit): a box with a thicker border, a warning triangle, bolder text
  and a "Try again" button. If it happens while scrolling for more, the photos already shown
  stay and the box shows up below them.

This also works for color-blind users, since nothing depends on color.

### Focus ring

It only shows when you use the keyboard, not when you click. For the search bar, CSS
(`:focus-visible`) isn't enough, because browsers always show the ring in text fields. So there's
a small check in `SearchBar.tsx` that tells whether focus came from a click or from Tab.

On a photo the ring is drawn just inside its edge, in two tones (dark and light), so it shows on
both dark and light photos. When a photo or its download button has keyboard focus, the card
looks the same as on hover: darker at the bottom, with the download button visible.

## Font

One font, **Lato**. Headings and body text differ by weight instead of using a second font. The
font is bundled with the project (`@fontsource/lato`), so it isn't loaded from Google.

## Corners

**Photos have sharp corners, everything you can click is rounded** (search bar, buttons, the
modal). A photo is a sharp rectangle, and all the controls share the same rounded look, so you
can tell right away what's content and what's clickable.

## Start page and grid

- Search bar at the top, photos right below. Before you search, popular photos ("Trending")
  show, so the page is never empty.
- The magnifying glass is a button. With text in the box it searches, like Enter. With an
  empty box it puts the cursor in the box, so you can start typing.
- Masonry grid: each photo keeps its own proportions, so nothing gets cropped oddly. 4 columns
  on desktop, 2 on tablet and 1 on phone.
- While photos load, gray boxes in the shape of the grid (skeletons) show instead of a spinner,
  so the page doesn't jump when the photos arrive.

## The topic row

Under the search bar are suggestions: Trending, Nature, Architecture, Street, Minimal, Portraits
and Textures. The selected word gets a line under it.

- Clicking a topic searches for it, but the word isn't typed into the search bar. The line is
  the only thing that shows what's selected. Searching for something yourself removes the line.
- It uses the same search as the search bar. There's no separate code for topics.
- The space between the words is part of the buttons, so the buttons touch. The mouse is
  always over a button, instead of the cursor flickering between pointer and arrow in the
  gaps.
- **On narrow screens** the row scrolls sideways. The scrollbar is hidden, so the edge fades out
  on the side where there are more words. Without that, the row stopped mid-word and looked
  broken. On phones the row runs all the way to the screen edge.

## Photo cards

When you hover a card, it darkens a little at the bottom, a download button appears and the
cursor turns into a "+". Stay a moment and the photo's description shows next to the cursor.

Touch screens have no hover, so there the download button is always visible.

## An open photo

**On desktop:** a white box of fixed size in the middle of a dark background. The box is the
same size whatever the photo, like on unsplash.com, and the photo fits inside it. The arrows and
the close button sit in the dark area, not on top of the photo. Clicking anywhere outside the
box closes it, and the cursor turns into a "−" there (the opposite of the "+" in the grid). Arrow
keys move between photos and Esc closes.

**On phones (under 700 px):** the same thing, but as a full-screen page. At the top is a row with
← back, the credit and a download button. There are no arrows; you go back and pick
another photo. A phone has no room for the dark area around the photo, and the arrows ended up
on top of the white box, white on white.

It isn't a real separate page. Then the grid would rebuild from the top when you go back and
you'd lose your place. Now the grid stays underneath.

**The credit** reads "Photo by *name* on *Unsplash*", with both linked, as Unsplash's API
guidelines ask. Both links carry `utm_source` and `utm_medium=referral`, so Unsplash can see the
visit came from this app. The name is bold, the rest is quieter gray.

**The download button** is light with gray text, so the photo is what stands out. On phones it
uses the same icon as the photo cards. The gray text is dark enough to read easily (contrast
5.1:1, the requirement is 4.5:1).

## Name and icon

The app is called **Photo Search**, which says what it does. Unsplash doesn't want apps using
their API to have names that sound like Unsplash.

The tab icon is four boxes of different heights, a tiny version of the grid. It's black and
turns white in dark mode.
