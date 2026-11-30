import { api } from '../../../api/client'
import type { ReviewImagePage } from '../types'

/** One page of the review, newest first; cursor is null for the first page; guestId limits it to one device's photos; limit defaults to the API's page size. */
export async function listReviewImages(accessToken: string, eventId: string, cursor: string | null, guestId?: string, limit?: number): Promise<ReviewImagePage> {
    const { data, response } = await api.GET('/me/events/{id}/images', {
        params: { path: { id: eventId }, query: { ...(cursor ? { cursor } : {}), ...(guestId ? { guestId } : {}), ...(limit ? { limit } : {}) } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
