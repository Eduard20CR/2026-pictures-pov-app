import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listEventGuests } from '../api/listEventGuests'
import { myEventsKeys } from '../queryKeys'

export function useEventGuests(eventId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myEventsKeys.guests(auth.user?.profile.sub, eventId),
        queryFn: accessToken ? () => listEventGuests(accessToken, eventId) : skipToken,
    })
}
