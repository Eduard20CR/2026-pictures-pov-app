import { api } from '../../../api/client'
import type { MyEvent } from '../types'
import { RenameEventError } from './RenameEventError'

/** Changes the event name (RF-ORG-06); the organizer's only (RN-05). */
export async function renameEvent(accessToken: string, eventId: string, name: string): Promise<MyEvent> {
    const { data, error, response } = await api.PATCH('/me/events/{id}', {
        params: { path: { id: eventId } },
        body: { name },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        // A body from outside the API (e.g. a gateway error) has no code: fall back to the status
        throw new RenameEventError(error?.code ?? `HTTP_${response.status}`)
    }

    return data
}
