import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { GuestBan } from '../types'

/** Whether this device was banned from uploading to the event (RN-11). */
export async function getGuestBan(publicCode: string): Promise<GuestBan> {
    const { data, error, response } = await api.GET('/events/{publicCode}/guest-ban', {
        params: { path: { publicCode } },
    })
    if (!response.ok || !data) {
        throw toApiError(error, response)
    }
    return data
}
