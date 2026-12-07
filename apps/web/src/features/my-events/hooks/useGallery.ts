import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getGallery } from '../api/getGallery'
import { myEventsKeys } from '../queryKeys'
import type { GalleryPhoto } from '../types'

// P-15: how often the gallery picks up new, hidden and shown photos.
const REFRESH_MS = 2 * 60 * 1000

// A signed thumbnail link lasts P-13 (15 minutes): reuse it for 10, so a tile never reloads a photo it already shows.
const LINK_REUSE_MS = 10 * 60 * 1000

type CachedPhoto = GalleryPhoto & { signedAt: number }

const NO_PHOTOS: GalleryPhoto[] = []

// Outside the hook, so React Query keeps the same array between renders while the data has not changed.
function withoutSignedAt(photos: CachedPhoto[]): GalleryPhoto[] {
    return photos.map(({ id, thumbnailUrl }) => ({ id, thumbnailUrl }))
}

/** The event's gallery, refreshed every P-15 while the tab is visible. */
export function useGallery(eventId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token
    const queryClient = useQueryClient()
    const queryKey = myEventsKeys.gallery(auth.user?.profile.sub, eventId)

    const query = useQuery({
        queryKey,
        queryFn: accessToken
            ? async () => {
                const fresh = await getGallery(accessToken, eventId)
                const previous = new Map((queryClient.getQueryData<CachedPhoto[]>(queryKey) ?? []).map((photo) => [photo.id, photo]))
                const now = Date.now()
                return fresh.map((photo): CachedPhoto => {
                    const kept = previous.get(photo.id)
                    return kept && now - kept.signedAt < LINK_REUSE_MS ? kept : { ...photo, signedAt: now }
                })
            }
            : skipToken,
        select: withoutSignedAt,
        // Polling stops while the tab is hidden (refetchIntervalInBackground is false).
        refetchInterval: REFRESH_MS,
        staleTime: REFRESH_MS,
    })

    return { photos: query.data ?? NO_PHOTOS, isPending: query.isPending, isError: query.isError }
}
