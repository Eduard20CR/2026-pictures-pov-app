import { api } from '../../../api/client'
import type { AdminEvent, ChangeableEventStatus } from '../types'

/** Opens or closes guest uploads (RF-ADM-14); administrators only. */
export async function changeEventStatus(accessToken: string, eventId: string, status: ChangeableEventStatus): Promise<AdminEvent> {
    const { data, response } = await api.PUT('/admin/events/{eventId}/status', {
        params: { path: { eventId } },
        body: { status },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
