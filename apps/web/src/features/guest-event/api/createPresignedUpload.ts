import { toApiError } from '../../../api/ApiError'
import { api } from '../../../api/client'
import type { PresignedUpload } from '../types'
import { UploadError } from './UploadError'

export async function createPresignedUpload(publicCode: string, file: File): Promise<PresignedUpload> {
    const { data, error, response } = await api.POST('/events/{publicCode}/uploads', {
        params: { path: { publicCode } },
        body: { contentType: file.type, sizeBytes: file.size },
    })

    if (!response.ok || !data) {
        throw new UploadError(toApiError(error, response).code)
    }

    return data
}