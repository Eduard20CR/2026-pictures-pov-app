import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { setGuestBanned } from '../api/setGuestBanned'
import { myEventsKeys } from '../queryKeys'

export function useSetGuestBanned(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ guestId, banned }: { guestId: string, banned: boolean }) =>
            setGuestBanned(auth.user?.access_token ?? '', eventId, guestId, banned),
        // Also on error: the list shows the current state.
        onSettled: () => queryClient.invalidateQueries({ queryKey: myEventsKeys.guests(auth.user?.profile.sub, eventId) }),
    })
}
