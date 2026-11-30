import { api } from '../../../api/client'
import type { EventUsage } from '../types'

/** Counted by the API on each call, never stored (RF-ADM-08); administrators only. */
export async function getEventUsage(accessToken: string, eventId: string): Promise<EventUsage> {
    const { data, response } = await api.GET('/admin/events/{eventId}/usage', {
        params: { path: { eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
