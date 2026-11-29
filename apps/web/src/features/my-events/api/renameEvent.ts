import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { MyEvent } from '../types'

/** Changes the event name (RF-ORG-06); the organizer's only (RN-05). */
export async function renameEvent(accessToken: string, eventId: string, name: string): Promise<MyEvent> {
    const { data, error, response } = await api.PATCH('/me/events/{id}', {
        params: { path: { id: eventId } },
        body: { name },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
