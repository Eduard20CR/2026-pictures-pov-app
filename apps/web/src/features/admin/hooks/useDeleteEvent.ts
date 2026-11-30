import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { deleteEvent } from '../api/deleteEvent'

export function useDeleteEvent() {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (eventId: string) => deleteEvent(auth.user?.access_token ?? '', eventId),
        // The deleted event leaves the admin list, and its page is not served from cache.
        onSuccess: (_data, eventId) => {
            queryClient.removeQueries({ queryKey: ['admin-event', eventId] })
            return queryClient.invalidateQueries({ queryKey: ['admin-events'] })
        },
    })
}
