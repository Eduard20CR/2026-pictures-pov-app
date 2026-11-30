import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { AdminEvent } from '../types'

/** Gives the event to another organizer email (RF-ADM-03); administrators only. */
export async function reassignEvent(accessToken: string, eventId: string, organizerEmail: string): Promise<AdminEvent> {
    const { data, error, response } = await api.PUT('/admin/events/{eventId}/owner', {
        params: { path: { eventId } },
        body: { organizerEmail },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
