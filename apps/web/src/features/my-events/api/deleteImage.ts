import { api } from '../../../api/client'

/** Deletes a photo for good (RF-ORG-18); the organizer's only (RN-05). */
export async function deleteImage(accessToken: string, eventId: string, imageId: string): Promise<void> {
    const { response } = await api.DELETE('/me/events/{id}/images/{imageId}', {
        params: { path: { id: eventId, imageId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok) {
        throw new Error(`HTTP_${response.status}`)
    }
}
