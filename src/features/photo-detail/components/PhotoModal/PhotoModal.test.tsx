import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../../../app/AppRoutes'
import type { UnsplashPhoto } from '../../../photo-search/api/types'
import { fakeUnsplash, requestedPaths } from '../../../../test/fakeUnsplash'
import { makePhoto } from '../../../../test/fixtures'
import { renderWithProviders } from '../../../../test/renderWithProviders'

// Integration tests for the routed modal: the real AppRoutes (both route
// trees — grid underneath, modal on top), real PhotoCards, real PhotoModal.
//
// Only masonic's layout is removed (it needs a real browser — see
// PhotoSearchPage.test.tsx): the grid is swapped for the REAL PhotoCards in a
// plain list, so clicking a card goes through the exact same Link and router
// state as in the app.
vi.mock('../../../photo-search/components/PhotoGrid/PhotoGrid', async () => {
  const { PhotoCard } = await import('../../../photo-search/components/PhotoCard/PhotoCard')
  return {
    PhotoGrid: ({ photos, query, hasInteracted }: { photos: UnsplashPhoto[]; query: string; hasInteracted: boolean }) => (
      <div>
        {photos.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} width={240} hasInteracted={hasInteracted} query={query} />
        ))}
      </div>
    ),
  }
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const TRENDING = [makePhoto('t1'), makePhoto('t2'), makePhoto('t3')]

// Renders the whole app at the start page and opens a photo by clicking its
// card in the grid — the normal way a visitor gets to the modal.
async function openFromGrid(photoName: string) {
  const user = userEvent.setup()
  const fetchMock = fakeUnsplash({ trending: TRENDING, search: {} })
  renderWithProviders(<AppRoutes />)
  await user.click(await screen.findByRole('link', { name: photoName }))
  return { user, fetchMock }
}

describe('PhotoModal — opened from the grid', () => {
  it('opens on top of the grid, reusing the already-loaded photo (no extra request)', async () => {
    const { fetchMock } = await openFromGrid('photo t2')

    expect(screen.getByRole('dialog', { name: 'photo t2' })).toBeInTheDocument()
    // The grid is still rendered underneath — closing won't lose your place.
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
    // Invisible when clicking around: the modal reads the grid's cache
    // instead of calling Unsplash again (rate limit, tech-decisions.md).
    expect(requestedPaths(fetchMock)).toEqual(['/photos'])
  })

  // Keyboard/screen-reader users must land inside the modal, not stay on a
  // card behind it — invisible to a mouse user.
  it('moves keyboard focus into the modal when it opens', async () => {
    await openFromGrid('photo t1')

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })

  it('arrow keys step to the next and previous photo, with no arrow past the ends', async () => {
    const { user } = await openFromGrid('photo t1')
    expect(screen.queryByRole('button', { name: 'Previous photo' })).not.toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('dialog', { name: 'photo t2' })).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('dialog', { name: 'photo t3' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next photo' })).not.toBeInTheDocument()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('dialog', { name: 'photo t2' })).toBeInTheDocument()
  })

  // Stepping through photos replaces the history entry (replace: true), so
  // closing goes straight back to the grid — not back through every photo
  // you looked at. Easy to break without noticing.
  it('closing after browsing goes straight back to the grid, not to the previous photo', async () => {
    const { user } = await openFromGrid('photo t1')
    await user.keyboard('{ArrowRight}{ArrowRight}')

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'photo t1' })).toBeInTheDocument()
  })

  // Both halves are invisible when clicking around in dev: the tracking call
  // (Unsplash API guideline — the photographer gets credit) and that the
  // file is actually SAVED, not just shown in a new tab (the `dl` param —
  // see photoDownloadUrl). jsdom can't download files, so the test records
  // which link was clicked instead of letting it navigate.
  it('download registers the download with Unsplash and saves the full-size file', async () => {
    const clickedHrefs: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clickedHrefs.push(this.href)
    })
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    const { user, fetchMock } = await openFromGrid('photo t1')

    await user.click(screen.getByRole('button', { name: 'Download' }))

    expect(requestedPaths(fetchMock)).toContain('/photos/t1/download')
    expect(clickedHrefs).toHaveLength(1)
    const downloadUrl = new URL(clickedHrefs[0])
    expect(downloadUrl.pathname).toBe('/t1/full')
    expect(downloadUrl.searchParams.get('dl')).toBe('t1-t1-unsplash.jpg')
    // Unsplash's own params on the URL are kept, not overwritten.
    expect(downloadUrl.searchParams.get('ixid')).toBe('track-t1')
    expect(openSpy).not.toHaveBeenCalled()
  })
})

// The modal has a search to reuse, but the photo isn't in what comes back
// (e.g. it was further down than page 1). It must still show the photo,
// never "No results for <photo id>".
describe('PhotoModal — photo not in the list', () => {
  it('fetches the photo on its own', async () => {
    // c9 exists, but isn't on page 1 of "cats".
    const fetchMock = fakeUnsplash({ trending: TRENDING, search: { cats: [makePhoto('c1')], more: [makePhoto('c9')] } })
    renderWithProviders(<AppRoutes />, {
      route: { pathname: '/photos/c9', state: { backgroundLocation: { pathname: '/' }, query: 'cats' } },
    })

    expect(await screen.findByRole('img', { name: 'photo c9' })).toBeInTheDocument()
    expect(screen.queryByText(/No results for/)).not.toBeInTheDocument()
    expect(requestedPaths(fetchMock)).toContain('/photos/c9')
  })
})

// A pasted/shared link to /photos/:id: no grid behind it, no list in cache.
describe('PhotoModal — direct link', () => {
  it('fetches that one photo and shows it with its photographer', async () => {
    const fetchMock = fakeUnsplash({ trending: TRENDING, search: {} })
    renderWithProviders(<AppRoutes />, { route: '/photos/t2' })

    expect(await screen.findByRole('link', { name: 'Photographer t2' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'photo t2' })).toBeInTheDocument()
    expect(requestedPaths(fetchMock)).toEqual(['/photos/t2'])
  })

  // Unsplash's API guidelines: credit as "Photo by X on Unsplash", and every
  // link to unsplash.com carries utm_source + utm_medium=referral. Easy to
  // miss, since the links still work without them.
  it('credits the photographer and Unsplash, with the referral params on both links', async () => {
    fakeUnsplash({ trending: TRENDING, search: {} })
    renderWithProviders(<AppRoutes />, { route: '/photos/t2' })

    const photographer = await screen.findByRole('link', { name: 'Photographer t2' })
    const unsplash = screen.getByRole('link', { name: 'Unsplash' })

    for (const link of [photographer, unsplash]) {
      const url = new URL(link.getAttribute('href')!)
      expect(url.searchParams.get('utm_source')).toBe('photo_search')
      expect(url.searchParams.get('utm_medium')).toBe('referral')
    }
    expect(photographer.closest('p')).toHaveTextContent('Photo by Photographer t2 on Unsplash')
  })

  // There's no grid to go "back" to — closing must land on the start page,
  // not leave the site or do nothing.
  it('closing goes to the start page', async () => {
    const user = userEvent.setup()
    fakeUnsplash({ trending: TRENDING, search: {} })
    renderWithProviders(<AppRoutes />, { route: '/photos/t2' })
    await screen.findByRole('link', { name: 'Photographer t2' })

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'photo t1' })).toBeInTheDocument()
  })

  it('shows an error with a retry button — not a blank modal — when the photo cannot be loaded', async () => {
    fakeUnsplash({ trending: TRENDING, search: {} })
    renderWithProviders(<AppRoutes />, { route: '/photos/does-not-exist' })

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
