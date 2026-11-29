import { beforeEach, expect, test, vi } from 'vitest'
import { api } from '../../../api/client'
import { failedCall } from '../../../api/failedCall'
import { inviteModerator } from './inviteModerator'

vi.mock('../../../api/client', () => ({ api: { POST: vi.fn() } }))

function failWith(status: number, error?: Parameters<typeof failedCall>[1]) {
    vi.mocked(api.POST).mockResolvedValue(failedCall(status, error))
}

beforeEach(() => vi.resetAllMocks())

test('throws the code the API sends when the email is already invited', async () => {
    failWith(409, { code: 'INVITATION_ALREADY_EXISTS' })

    await expect(inviteModerator('token', '1', 'beto@example.com')).rejects.toMatchObject({
        code: 'INVITATION_ALREADY_EXISTS',
    })
})

test('throws HTTP_<status> when the API sends no code', async () => {
    failWith(502)

    await expect(inviteModerator('token', '1', 'beto@example.com')).rejects.toMatchObject({ code: 'HTTP_502' })
})
