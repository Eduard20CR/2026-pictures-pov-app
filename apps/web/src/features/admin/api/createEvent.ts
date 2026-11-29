import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { AdminEvent, CreateEventRequest } from '../types'

export async function createEvent(accessToken: string, body: CreateEventRequest): Promise<AdminEvent> {
    const { data, error, response } = await api.POST('/admin/events', {
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
    })

    if (!response.ok || !data) {
        throw toApiError(error, response)
    }

    return data
}