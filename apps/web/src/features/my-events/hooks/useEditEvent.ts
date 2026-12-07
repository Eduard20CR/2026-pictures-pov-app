import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { editEvent, type EventEdit } from '../api/editEvent'
import { myEventsKeys } from '../queryKeys'

export function useEditEvent(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (edit: EventEdit) => editEvent(auth.user?.access_token ?? '', eventId, edit),
        onSuccess: (event) => {
            queryClient.setQueryData(myEventsKeys.event(auth.user?.profile.sub, eventId), event)
            // The list shows the name too.
            return queryClient.invalidateQueries({ queryKey: myEventsKeys.list(auth.user?.profile.sub), exact: true })
        },
    })
}
