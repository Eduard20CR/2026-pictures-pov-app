import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { inviteModerator } from '../api/inviteModerator'
import { myEventsKeys } from '../queryKeys'

export function useInviteModerator(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (email: string) => inviteModerator(auth.user?.access_token ?? '', eventId, email),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKeys.moderators(auth.user?.profile.sub, eventId) }),
    })
}
