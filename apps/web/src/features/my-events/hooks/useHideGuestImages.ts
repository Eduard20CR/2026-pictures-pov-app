import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { hideGuestImages } from '../api/hideGuestImages'
import { myEventsKeys } from '../queryKeys'

export function useHideGuestImages(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (guestId: string) => hideGuestImages(auth.user?.access_token ?? '', eventId, guestId),
        // Also on error: the review shows the current state.
        onSettled: () => queryClient.invalidateQueries({ queryKey: myEventsKeys.review(auth.user?.profile.sub, eventId) }),
    })
}
