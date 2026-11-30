import { api } from '../../../api/client'

/** Deletes the event for good (RF-ADM-04, RN-06); administrators only. */
export async function deleteEvent(accessToken: string, eventId: string): Promise<void> {
    const { response } = await api.DELETE('/admin/events/{eventId}', {
        params: { path: { eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok) {
        throw new Error(`HTTP_${response.status}`)
    }
}
