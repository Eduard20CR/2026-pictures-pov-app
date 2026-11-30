import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { changeEventStatus } from '../api/changeEventStatus'
import type { ChangeableEventStatus } from '../types'

export function useChangeEventStatus() {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ eventId, status }: { eventId: string, status: ChangeableEventStatus }) =>
            changeEventStatus(auth.user?.access_token ?? '', eventId, status),
        // The page shows the new state at once; the admin list refetches to agree with it.
        onSuccess: (event) => {
            queryClient.setQueryData(['admin-event', event.id], event)
            return queryClient.invalidateQueries({ queryKey: ['admin-events'] })
        },
    })
}
