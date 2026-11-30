import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { editEvent } from '../api/editEvent'
import type { EditEventRequest } from '../types'

export function useEditEvent() {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ eventId, body }: { eventId: string, body: EditEventRequest }) =>
            editEvent(auth.user?.access_token ?? '', eventId, body),
        // The page shows the new data at once; the admin list refetches to agree with it.
        onSuccess: (event) => {
            queryClient.setQueryData(['admin-event', event.id], event)
            return queryClient.invalidateQueries({ queryKey: ['admin-events'] })
        },
    })
}
