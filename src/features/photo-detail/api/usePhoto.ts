import { useQuery } from '@tanstack/react-query'
import { getPhoto } from '../../photo-search/api/unsplashClient'

interface UsePhotoOptions {
  enabled?: boolean
}

// Fallback for PhotoModal when there's no search list to find the photo in
// (a direct visit to /photos/:id) — see getPhoto()'s own comment.
export function usePhoto(photoId: string, options: UsePhotoOptions = {}) {
  return useQuery({
    queryKey: ['photo', photoId],
    queryFn: () => getPhoto(photoId),
    enabled: options.enabled ?? true,
  })
}
