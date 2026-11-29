import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { renameEvent } from '../api/renameEvent'

export function useRenameEvent(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (name: string) => renameEvent(auth.user?.access_token ?? '', eventId, name),
        onSuccess: (event) => {
            queryClient.setQueryData(['my-events', auth.user?.profile.sub, eventId], event)
            // The list shows the name too.
            return queryClient.invalidateQueries({ queryKey: ['my-events', auth.user?.profile.sub], exact: true })
        },
    })
}
