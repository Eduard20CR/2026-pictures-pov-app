import { api } from '../../../api/client'
import type { MyEvent } from '../types'

/** Changes the event name (RF-ORG-06); the organizer's only (RN-05). */
export async function renameEvent(accessToken: string, eventId: string, name: string): Promise<MyEvent> {
    const { data, response } = await api.PUT('/me/events/{id}/name', {
        params: { path: { id: eventId } },
        body: { name },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
