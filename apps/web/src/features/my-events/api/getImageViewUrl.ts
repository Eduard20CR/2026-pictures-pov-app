import { api } from '../../../api/client'

/** Temporary signed link that shows a photo's original (RF-ORG-11, RF-MOD-02, RN-08). */
export async function getImageViewUrl(accessToken: string, eventId: string, imageId: string): Promise<string> {
    const { data, response } = await api.GET('/me/events/{id}/images/{imageId}/view', {
        params: { path: { id: eventId, imageId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data.url
}
