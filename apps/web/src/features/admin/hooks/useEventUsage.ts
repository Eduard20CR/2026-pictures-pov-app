import { useMutation } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getEventUsage } from '../api/getEventUsage'

/** A mutation, not a query: usage is counted only when the admin clicks, and again on every click. */
export function useEventUsage() {
    const auth = useAuth()

    return useMutation({
        mutationFn: (eventId: string) => getEventUsage(auth.user?.access_token ?? '', eventId),
    })
}
