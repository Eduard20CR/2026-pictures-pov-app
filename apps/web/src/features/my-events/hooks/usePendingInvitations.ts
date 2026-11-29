import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listPendingInvitations } from '../api/listPendingInvitations'
import { myInvitationsKeys } from '../queryKeys'

export function usePendingInvitations() {
    const auth = useAuth()
    const accessToken = auth.user?.access_token

    return useQuery({
        queryKey: myInvitationsKeys.pending(auth.user?.profile.sub),
        queryFn: accessToken ? () => listPendingInvitations(accessToken) : skipToken,
    })
}
