import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { acceptInvitation } from '../api/acceptInvitation'
import { myEventsKeys, myInvitationsKeys } from '../queryKeys'

export function useAcceptInvitation() {
    const auth = useAuth()
    const queryClient = useQueryClient()
    const sub = auth.user?.profile.sub

    return useMutation({
        mutationFn: (id: string) => acceptInvitation(auth.user?.access_token ?? '', id),
        // Also on error: a removed invitation leaves the list, and the user sees the current state.
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: myInvitationsKeys.pending(sub) }),
            queryClient.invalidateQueries({ queryKey: myEventsKeys.list(sub) }),
        ]),
    })
}
