import { api } from '../../../api/client'
import type { EventGuest } from '../types'

/** The devices with photos in the review, by name; no photo links. */
export async function listEventGuests(accessToken: string, eventId: string): Promise<EventGuest[]> {
    const { data, response } = await api.GET('/me/events/{id}/guests', {
        params: { path: { id: eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
