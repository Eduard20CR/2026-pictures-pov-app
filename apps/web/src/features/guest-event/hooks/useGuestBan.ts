import { useQuery } from '@tanstack/react-query'
import { getGuestBan } from '../api/getGuestBan'

export const guestBanKey = (publicCode: string) => ['events', publicCode, 'guest-ban']

export function useGuestBan(publicCode: string) {
    return useQuery({
        queryKey: guestBanKey(publicCode),
        queryFn: () => getGuestBan(publicCode),
    })
}
