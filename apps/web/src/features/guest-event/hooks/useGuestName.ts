import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getGuestName } from '../api/getGuestName'
import { saveGuestName } from '../api/saveGuestName'

const guestNameKey = (publicCode: string) => ['events', publicCode, 'guest-name']

export function useGuestName(publicCode: string) {
    return useQuery({
        queryKey: guestNameKey(publicCode),
        queryFn: () => getGuestName(publicCode),
    })
}

export function useSaveGuestName(publicCode: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (name: string) => saveGuestName(publicCode, name),
        onSuccess: (guestName) => queryClient.setQueryData(guestNameKey(publicCode), guestName),
    })
}
