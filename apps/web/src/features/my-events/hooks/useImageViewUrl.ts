import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getImageViewUrl } from '../api/getImageViewUrl'

/** Reused while going back and forth; the viewer asks for a new link if this one expired first (P-12). */
const VIEW_URL_STALE_MS = 10 * 60 * 1000

/** The original of one photo, requested only when it is opened. */
export function useImageViewUrl(eventId: string, imageId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        // Keyed by user, so one user's link is never shown to another.
        queryKey: ['image-view', auth.user?.profile.sub, eventId, imageId],
        queryFn: accessToken ? () => getImageViewUrl(accessToken, eventId, imageId) : skipToken,
        staleTime: VIEW_URL_STALE_MS,
    })
}
