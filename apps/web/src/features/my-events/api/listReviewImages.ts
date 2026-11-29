import { api } from '../../../api/client'
import type { ReviewImagePage } from '../types'

/** One page of the review, newest first; cursor is null for the first page; guestId limits it to one device's photos. */
export async function listReviewImages(accessToken: string, eventId: string, cursor: string | null, guestId?: string): Promise<ReviewImagePage> {
    const { data, response } = await api.GET('/me/events/{id}/images', {
        params: { path: { id: eventId }, query: { ...(cursor ? { cursor } : {}), ...(guestId ? { guestId } : {}) } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
