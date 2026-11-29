import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listModerators } from '../api/listModerators'
import { myEventsKeys } from '../queryKeys'

export function useModerators(eventId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myEventsKeys.moderators(auth.user?.profile.sub, eventId),
        queryFn: accessToken ? () => listModerators(accessToken, eventId) : skipToken,
    })
}
