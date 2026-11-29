// Only the fields we actually use from Unsplash's photo object — not the
// full response shape (it includes a lot we never touch: exif, location,
// sponsorship, etc.).
export interface UnsplashPhoto {
  id: string
  description: string | null
  alt_description: string | null
  width: number
  height: number
  color: string | null
  urls: {
    raw: string
    full: string
    regular: string
    small: string
    thumb: string
  }
  links: {
    html: string
    // Must be GETed whenever the user downloads a photo — not optional. Unsplash's
    // API guidelines require this separate "register a download" call so the
    // photographer's download count is tracked; just linking to urls.full isn't enough.
    download_location: string
  }
  user: {
    name: string
    username: string
    links: {
      html: string
    }
  }
}

// What both /search/photos and /photos get normalized into (see
// unsplashClient.ts) — one shape, regardless of which endpoint answered.
export interface PhotoPage {
  results: UnsplashPhoto[]
  nextPage: number | null
}
