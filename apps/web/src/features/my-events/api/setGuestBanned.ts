import { api } from '../../../api/client'

/** Bans a device from uploading to the event or lifts the ban (RF-ORG-25, RF-MOD-08). */
export async function setGuestBanned(accessToken: string, eventId: string, guestId: string, banned: boolean): Promise<void> {
    const { response } = await api.PATCH('/me/events/{id}/guests/{guestId}', {
        params: { path: { id: eventId, guestId } },
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { banned },
    })

    if (!response.ok) {
        throw new Error(`HTTP_${response.status}`)
    }
}
