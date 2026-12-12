/** Only the fields we use from Unsplash's photo object. */
export interface UnsplashPhoto {
  id: string
  description: string | null
  alt_description: string | null
  width: number
  height: number
  urls: {
    full: string
    regular: string
    small: string
  }
  links: {
    html: string
    /**
     * Must be called on every download (Unsplash API rule): it counts the
     * download for the photographer. See registerDownload.
     */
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

/** One shape for both search and trending results. */
export interface PhotoPage {
  results: UnsplashPhoto[]
  nextPage: number | null
}
