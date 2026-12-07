import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { components } from '../../../api/schema'
import type { MyEvent } from '../types'

export type EventEdit = components['schemas']['EditMyEventRequest']

/** Changes the fields sent: name (RF-ORG-06), color (RF-ORG-08); the organizer's only (RN-05). */
export async function editEvent(accessToken: string, eventId: string, edit: EventEdit): Promise<MyEvent> {
    const { data, error, response } = await api.PATCH('/me/events/{id}', {
        params: { path: { id: eventId } },
        body: edit,
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
