import type { components } from './schema'

type ApiProblem = components['schemas']['ApiProblem']

export type FieldErrors = Record<string, string>

/** A failed API call: the API's error code (ADR 0016) and, for a validation error, the message per field. */
export class ApiError extends Error {
    readonly code: string
    readonly fieldErrors: FieldErrors

    constructor(code: string, fieldErrors: FieldErrors = {}) {
        super(code)
        this.code = code
        this.fieldErrors = fieldErrors
    }
}

/** A body from outside the API (e.g. a gateway error) has no code: falls back to HTTP_<status>. */
export function toApiError(error: ApiProblem | undefined, response: Response): ApiError {
    const fieldErrors: FieldErrors = {}
    error?.errors?.forEach(({ field, message }) => { fieldErrors[field] = message })
    return new ApiError(error?.code ?? `HTTP_${response.status}`, fieldErrors)
}
