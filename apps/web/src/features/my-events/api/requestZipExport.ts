import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { ZipExport } from '../types'

/** Starts the ZIP in the background, or returns the one in progress (ADR 0008). */
export async function requestZipExport(accessToken: string, eventId: string): Promise<ZipExport> {
    const { data, error, response } = await api.POST('/me/events/{id}/zip-export', {
        params: { path: { id: eventId } },
        headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}
