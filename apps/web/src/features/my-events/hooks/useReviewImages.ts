import { skipToken, useInfiniteQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listReviewImages } from '../api/listReviewImages'
import { myEventsKeys } from '../queryKeys'

// Signed thumbnail links expire (P-13): drop pages well before that.
const PAGE_LIFETIME_MS = 5 * 60 * 1000

// The per-device limit (RN-01) tops out at 100 (the API's IMAGES_PER_USER_MAX), its largest page: one page holds a whole guest's group.
const GUEST_PHOTOS_MAX = 100

/** Every photo of the event, paged; or all of guestId's device's photos in a single page. */
export function useReviewImages(eventId: string, guestId?: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useInfiniteQuery({
        queryKey: guestId
            ? myEventsKeys.guestReview(auth.user?.profile.sub, eventId, guestId)
            : myEventsKeys.review(auth.user?.profile.sub, eventId),
        queryFn: accessToken ? ({ pageParam }) => listReviewImages(accessToken, eventId, pageParam, guestId, guestId ? GUEST_PHOTOS_MAX : undefined) : skipToken,
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        staleTime: PAGE_LIFETIME_MS,
        gcTime: PAGE_LIFETIME_MS,
    })
}
