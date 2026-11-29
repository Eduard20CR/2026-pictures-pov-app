import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getZipExport } from '../api/getZipExport'
import { myEventsKeys } from '../queryKeys'

/** While the ZIP is in progress, how often the page asks again. */
const POLL_MS = 10_000

export function useZipExport(eventId: string) {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myEventsKeys.zipExport(auth.user?.profile.sub, eventId),
        queryFn: accessToken ? () => getZipExport(accessToken, eventId) : skipToken,
        refetchInterval: (query) => (query.state.data?.status === 'IN_PROGRESS' ? POLL_MS : false),
    })
}
