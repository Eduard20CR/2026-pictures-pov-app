import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { listUsers } from '../api/listUsers'

export function useUsers(email: string, page: number) {
    const auth = useAuth()

    return useQuery({
        queryKey: ['admin-users', email, page],
        queryFn: () => listUsers(auth.user?.access_token ?? '', email, page),
        placeholderData: keepPreviousData,
    })
}
