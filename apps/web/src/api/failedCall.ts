import type { components } from './schema'

type ApiProblem = components['schemas']['ApiProblem']

/** For tests: what openapi-fetch resolves to when a request fails. */
export function failedCall(status: number, error?: Partial<ApiProblem>) {
    return { data: undefined, error, response: new Response(null, { status }) } as never
}
