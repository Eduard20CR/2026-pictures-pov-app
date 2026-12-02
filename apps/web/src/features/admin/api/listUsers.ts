import { api } from '../../../api/client'
import type { AdminUserPage } from '../types'

export async function listUsers(accessToken: string, email: string, page: number): Promise<AdminUserPage> {
    const { data, response } = await api.GET('/admin/users', {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { query: { email: email || undefined, page, size: 20 } },
    })

    if (!response.ok || !data) {
        throw new Error(`HTTP_${response.status}`)
    }

    return data
}
