import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { renameEvent } from '../api/renameEvent'
import { myEventsKeys } from '../queryKeys'

export function useRenameEvent(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (name: string) => renameEvent(auth.user?.access_token ?? '', eventId, name),
        onSuccess: (event) => {
            queryClient.setQueryData(myEventsKeys.event(auth.user?.profile.sub, eventId), event)
            // The list shows the name too.
            return queryClient.invalidateQueries({ queryKey: myEventsKeys.list(auth.user?.profile.sub), exact: true })
        },
    })
}
