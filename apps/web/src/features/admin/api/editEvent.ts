import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { AdminEvent, EditEventRequest } from '../types'

/** Replaces the editable data of an event (RF-ADM-03); administrators only. */
export async function editEvent(accessToken: string, eventId: string, body: EditEventRequest): Promise<AdminEvent> {
    const { data, error, response } = await api.PATCH('/admin/events/{eventId}', {
        params: { path: { eventId } },
        body,
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
