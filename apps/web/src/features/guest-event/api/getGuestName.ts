import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { GuestName } from '../types'

/** The name this device gave for the event (RF-INV-06); null until given. */
export async function getGuestName(publicCode: string): Promise<GuestName> {
    const { data, error, response } = await api.GET('/events/{publicCode}/guest-name', {
        params: { path: { publicCode } },
    })
    if (!response.ok || !data) {
        throw toApiError(error, response)
    }
    return data
}
