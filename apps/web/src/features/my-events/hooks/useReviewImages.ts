import { skipToken, useInfiniteQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listReviewImages } from '../api/listReviewImages'
import { myEventsKeys } from '../queryKeys'

// Signed thumbnail links expire (P-13): drop pages well before that.
const PAGE_LIFETIME_MS = 5 * 60 * 1000

/** Every photo of the event, or only guestId's device's. */
export function useReviewImages(eventId: string, guestId?: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useInfiniteQuery({
        queryKey: guestId
            ? myEventsKeys.guestReview(auth.user?.profile.sub, eventId, guestId)
            : myEventsKeys.review(auth.user?.profile.sub, eventId),
        queryFn: accessToken ? ({ pageParam }) => listReviewImages(accessToken, eventId, pageParam, guestId) : skipToken,
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        staleTime: PAGE_LIFETIME_MS,
        gcTime: PAGE_LIFETIME_MS,
    })
}
