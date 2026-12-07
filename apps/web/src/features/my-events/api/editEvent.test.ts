import { beforeEach, expect, test, vi } from 'vitest'
import { api } from '../../../api/client'
import { failedCall } from '../../../api/failedCall'
import { editEvent } from './editEvent'

vi.mock('../../../api/client', () => ({ api: { PATCH: vi.fn() } }))

function failWith(status: number, error?: Parameters<typeof failedCall>[1]) {
    vi.mocked(api.PATCH).mockResolvedValue(failedCall(status, error))
}

beforeEach(() => vi.resetAllMocks())

test('throws the code the API sends when the name is blank', async () => {
    failWith(400, { code: 'VALIDATION_FAILED' })

    await expect(editEvent('token', '1', { name: '   ' })).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
})

test('throws HTTP_<status> when the API sends no code', async () => {
    failWith(502)

    await expect(editEvent('token', '1', { name: 'Boda de Ana' })).rejects.toMatchObject({ code: 'HTTP_502' })
})
