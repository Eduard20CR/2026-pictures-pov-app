import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getMyEvent } from '../api/getMyEvent'
import { myEventsKeys } from '../queryKeys'

export function useMyEvent(id: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myEventsKeys.event(auth.user?.profile.sub, id),
        queryFn: accessToken ? () => getMyEvent(accessToken, id) : skipToken,
    })
}
