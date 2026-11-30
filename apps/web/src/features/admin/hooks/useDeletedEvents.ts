import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listDeletedEvents } from '../api/listDeletedEvents'

export function useDeletedEvents(page: number) {
    const auth = useAuth()

    return useQuery({
        queryKey: ['admin-events', 'deleted', page],
        queryFn: () => listDeletedEvents(auth.user?.access_token ?? '', page),
        placeholderData: keepPreviousData,
    })
}
