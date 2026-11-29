import { api } from '../../../api/client'

/** Hides a photo from the gallery or shows it again (RF-ORG-16, RF-ORG-17, RF-MOD-06). */
export async function setImageHidden(accessToken: string, eventId: string, imageId: string, hidden: boolean): Promise<void> {
    const { response } = await api.PATCH('/me/events/{id}/images/{imageId}', {
        params: { path: { id: eventId, imageId } },
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { hidden },
    })

    if (!response.ok) {
        throw new Error(`HTTP_${response.status}`)
    }
}
