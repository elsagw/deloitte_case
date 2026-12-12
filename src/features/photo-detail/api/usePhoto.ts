import { useQuery } from '@tanstack/react-query'
import { getPhoto } from '../../photo-search/api/unsplashClient'

interface UsePhotoOptions {
  enabled?: boolean
}

/** Fetches one photo by id, when PhotoModal has no list to find it in (a direct link or a reload). */
export function usePhoto(photoId: string, options: UsePhotoOptions = {}) {
  return useQuery({
    queryKey: ['photo', photoId],
    // signal: cancelled if the modal closes before the photo has loaded.
    queryFn: ({ signal }) => getPhoto(photoId, signal),
    enabled: options.enabled ?? true,
  })
}
