import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { Invitation } from '../types'

/** The event's MODERATOR invitations, Pending or Accepted (RF-ORG-23). Organizer only. */
export async function listModerators(accessToken: string, eventId: string): Promise<Invitation[]> {
    const { data, error, response } = await api.GET('/me/events/{id}/invitations', {
        params: { path: { id: eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
