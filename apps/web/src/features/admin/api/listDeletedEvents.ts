import { api } from '../../../api/client'
import type { DeletedEventPage } from '../types'

export async function listDeletedEvents(accessToken: string, page: number): Promise<DeletedEventPage> {
    const { data, response } = await api.GET('/admin/events/deleted', {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { query: { page, size: 20 } },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
