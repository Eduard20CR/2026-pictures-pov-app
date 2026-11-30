import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getAdminEvent } from '../api/getAdminEvent'

export function useAdminEvent(eventId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: ['admin-event', eventId],
        queryFn: accessToken ? () => getAdminEvent(accessToken, eventId) : skipToken,
    })
}
