import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { reassignEvent } from '../api/reassignEvent'

export function useReassignEvent() {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ eventId, organizerEmail }: { eventId: string, organizerEmail: string }) =>
            reassignEvent(auth.user?.access_token ?? '', eventId, organizerEmail),
        // The page shows the new data at once; the admin list refetches to agree with it.
        onSuccess: (event) => {
            queryClient.setQueryData(['admin-event', event.id], event)
            return queryClient.invalidateQueries({ queryKey: ['admin-events'] })
        },
    })
}
