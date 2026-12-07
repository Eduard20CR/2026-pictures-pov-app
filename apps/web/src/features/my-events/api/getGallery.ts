import { api } from '../../../api/client'
import type { GalleryPhoto } from '../types'

/** The gallery: the event's latest visible photos (P-14), newest first. */
export async function getGallery(accessToken: string, eventId: string): Promise<GalleryPhoto[]> {
    const { data, response } = await api.GET('/me/events/{id}/gallery', {
        params: { path: { id: eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data.items
}
