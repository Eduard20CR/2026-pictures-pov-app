import { expect, test } from 'vitest'
import { apiError } from './ApiError'

test('carries the code the API sends', () => {
    const error = apiError({ code: 'INVITATION_ALREADY_EXISTS' } as never, new Response(null, { status: 409 }))

    expect(error.code).toBe('INVITATION_ALREADY_EXISTS')
    expect(error.fieldErrors).toEqual({})
})

test('falls back to HTTP_<status> when the body has no code', () => {
    const error = apiError(undefined, new Response(null, { status: 502 }))

    expect(error.code).toBe('HTTP_502')
})

test('carries each field error by field name', () => {
    const error = apiError(
        { code: 'VALIDATION_FAILED', errors: [{ field: 'name', message: 'must not be blank' }] } as never,
        new Response(null, { status: 400 }),
    )

    expect(error.fieldErrors).toEqual({ name: 'must not be blank' })
})
