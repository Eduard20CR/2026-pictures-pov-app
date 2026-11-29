import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { removeModerator } from '../api/removeModerator'
import { myEventsKeys } from '../queryKeys'

export function useRemoveModerator(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (invitationId: string) => removeModerator(auth.user?.access_token ?? '', eventId, invitationId),
        // Also on error: the list shows the current state.
        onSettled: () => queryClient.invalidateQueries({ queryKey: myEventsKeys.moderators(auth.user?.profile.sub, eventId) }),
    })
}
