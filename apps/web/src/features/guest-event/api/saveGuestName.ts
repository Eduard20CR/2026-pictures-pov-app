import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { GuestName } from '../types'

/** Sets or changes this device's name for the event (RF-INV-06). */
export async function saveGuestName(publicCode: string, name: string): Promise<GuestName> {
    const { data, error, response } = await api.PUT('/events/{publicCode}/guest-name', {
        params: { path: { publicCode } },
        body: { name },
    })
    if (!response.ok || !data) {
        throw toApiError(error, response)
    }
    return data
}
