import type { UnsplashPhoto } from '../features/photo-search/api/types'

// A minimal but complete photo object, shared by every test file so test
// data looks the same everywhere. alt_description is what the UI shows as
// the photo's accessible name, so tests can find photos by it.
export function makePhoto(id: string): UnsplashPhoto {
  return {
    id,
    description: null,
    alt_description: `photo ${id}`,
    width: 4000,
    height: 3000,
    color: null,
    // Realistic, non-empty URLs: an empty href/src isn't a real link/image to
    // the accessibility tree, so tests looking things up by role would miss them.
    urls: {
      raw: `https://images.example/${id}/raw`,
      // Like Unsplash's real URLs, `full` already carries query params.
      full: `https://images.example/${id}/full?ixid=track-${id}&fm=jpg`,
      regular: `https://images.example/${id}/regular`,
      small: `https://images.example/${id}/small`,
      thumb: `https://images.example/${id}/thumb`,
    },
    links: {
      html: `https://unsplash.example/photos/${id}`,
      download_location: `https://api.unsplash.com/photos/${id}/download`,
    },
    user: { name: `Photographer ${id}`, username: id, links: { html: `https://unsplash.example/@${id}` } },
  }
}
