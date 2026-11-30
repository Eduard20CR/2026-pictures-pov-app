import { api } from '../../../api/client'
import type { AdminEvent } from '../types'

/** null on 404: the event does not exist. A Deleted event is returned, to read only. */
export async function getAdminEvent(accessToken: string, eventId: string): Promise<AdminEvent | null> {
    const { data, response } = await api.GET('/admin/events/{eventId}', {
        params: { path: { eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (response.status === 404) {
        return null
    }
    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
