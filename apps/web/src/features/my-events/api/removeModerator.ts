import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'

/** Deletes a MODERATOR invitation: its access ends at once (RF-ORG-23). Organizer only. */
export async function removeModerator(accessToken: string, eventId: string, invitationId: string): Promise<void> {
    const { error, response } = await api.DELETE('/me/events/{id}/invitations/{invitationId}', {
        params: { path: { id: eventId, invitationId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok) {
        throw toApiError(error, response)
    }
}
