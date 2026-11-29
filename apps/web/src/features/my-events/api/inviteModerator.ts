import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { Invitation } from '../types'

export async function inviteModerator(accessToken: string, eventId: string, email: string): Promise<Invitation> {
    const { data, error, response } = await api.POST('/me/events/{id}/invitations', {
        params: { path: { id: eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { email },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
