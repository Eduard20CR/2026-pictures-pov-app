import { beforeEach, expect, test, vi } from 'vitest'
import { api } from '../../../api/client'
import type { components } from '../../../api/schema'
import { renameEvent } from './renameEvent'

vi.mock('../../../api/client', () => ({ api: { PATCH: vi.fn() } }))

type ApiProblem = components['schemas']['ApiProblem']

// Script for api.PATCH: what openapi-fetch returns when the request fails
function failWith(status: number, error?: Partial<ApiProblem>) {
    vi.mocked(api.PATCH).mockResolvedValue(
        { data: undefined, error, response: new Response(null, { status }) } as never,
    )
}

beforeEach(() => vi.resetAllMocks())

test('throws the code the API sends when the name is blank', async () => {
    failWith(400, { code: 'VALIDATION_FAILED' })

    await expect(renameEvent('token', '1', '   ')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
})

test('throws HTTP_<status> when the API sends no code', async () => {
    failWith(502)

    await expect(renameEvent('token', '1', 'Boda de Ana')).rejects.toMatchObject({ code: 'HTTP_502' })
})
