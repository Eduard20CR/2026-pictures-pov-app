import { api } from '../../../api/client'

/** Hides all of one device's processed photos from the gallery in one request (RF-ORG-19, RF-MOD-09). */
export async function hideGuestImages(accessToken: string, eventId: string, guestId: string): Promise<void> {
    const { response } = await api.PATCH('/me/events/{id}/guests/{guestId}/images', {
        params: { path: { id: eventId, guestId } },
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { hidden: true },
    })

    if (!response.ok) {
        throw new Error(`HTTP_${response.status}`)
    }
}
