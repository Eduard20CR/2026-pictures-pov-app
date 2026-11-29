import { beforeEach, expect, test, vi } from 'vitest'
import { api } from '../../../api/client'
import { failedCall } from '../../../api/failedCall'
import { createPresignedUpload } from './createPresignedUpload'

vi.mock('../../../api/client', () => ({ api: { POST: vi.fn() } }))

const photo = new File(['content'], 'a.jpg', { type: 'image/jpeg' })

function failWith(status: number, error?: Parameters<typeof failedCall>[1]) {
    vi.mocked(api.POST).mockResolvedValue(failedCall(status, error))
}

beforeEach(() => vi.resetAllMocks())

test('throws the code the API sends', async () => {
    failWith(409, { code: 'UPLOAD_LIMIT_REACHED' })

    await expect(createPresignedUpload('abc', photo)).rejects.toMatchObject({ code: 'UPLOAD_LIMIT_REACHED' })
})

test('throws HTTP_<status> when the API sends no code', async () => {
    failWith(502)

    await expect(createPresignedUpload('abc', photo)).rejects.toMatchObject({ code: 'HTTP_502' })
})
