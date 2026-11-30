// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useAuth } from 'react-oidc-context'
import { beforeEach, expect, test, vi } from 'vitest'
import { useReviewImages } from './useReviewImages'
import { listReviewImages } from '../api/listReviewImages'

vi.mock('../api/listReviewImages')
vi.mock('react-oidc-context')

function renderImages(guestId?: string) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    return renderHook(() => useReviewImages('1', guestId), { wrapper })
}

beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({ user: { access_token: 'token', profile: { sub: 'u1' } } } as unknown as ReturnType<typeof useAuth>)
    vi.mocked(listReviewImages).mockResolvedValue({ items: [], nextCursor: 'next' })
})

test('a guest\'s group loads all of the device\'s photos in one request, with no more pages', async () => {
    vi.mocked(listReviewImages).mockResolvedValue({ items: [], nextCursor: null })
    const { result } = renderImages('g1')

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(listReviewImages).toHaveBeenCalledExactlyOnceWith('token', '1', null, 'g1', 100)
    expect(result.current.hasNextPage).toBe(false)
})

test('the whole review keeps paging', async () => {
    const { result } = renderImages()

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(listReviewImages).toHaveBeenCalledExactlyOnceWith('token', '1', null, undefined, undefined)
    expect(result.current.hasNextPage).toBe(true)
})
