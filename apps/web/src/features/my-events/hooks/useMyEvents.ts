import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listMyEvents } from '../api/listMyEvents'
import { myEventsKeys } from '../queryKeys'

export function useMyEvents() {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myEventsKeys.list(auth.user?.profile.sub),
        queryFn: accessToken ? () => listMyEvents(accessToken) : skipToken,
    })
}
