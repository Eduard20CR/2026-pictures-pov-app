// @vitest-environment jsdom
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useAuth } from 'react-oidc-context'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useGallery } from './useGallery'
import { getGallery } from '../api/getGallery'

vi.mock('../api/getGallery')
vi.mock('react-oidc-context')

const MINUTE = 60 * 1000

function renderGallery() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    return renderHook(() => useGallery('1'), { wrapper })
}

async function advance(ms: number) {
    await act(() => vi.advanceTimersByTimeAsync(ms))
}

beforeEach(() => {
    vi.resetAllMocks()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    focusManager.setFocused(true)
    vi.mocked(useAuth).mockReturnValue({ user: { access_token: 'token', profile: { sub: 'u1' } } } as unknown as ReturnType<typeof useAuth>)
})

afterEach(() => {
    vi.useRealTimers()
    focusManager.setFocused(undefined)
})

test('the gallery refreshes every 2 minutes: new photos come in and hidden ones leave', async () => {
    vi.mocked(getGallery)
        .mockResolvedValueOnce([{ id: 'a', thumbnailUrl: 'a1' }])
        .mockResolvedValueOnce([{ id: 'b', thumbnailUrl: 'b1' }])
    const { result } = renderGallery()
    await waitFor(() => expect(result.current.photos).toEqual([{ id: 'a', thumbnailUrl: 'a1' }]))

    await advance(2 * MINUTE)

    await waitFor(() => expect(result.current.photos).toEqual([{ id: 'b', thumbnailUrl: 'b1' }]))
    expect(getGallery).toHaveBeenCalledWith('token', '1')
})

test('while the tab is hidden the gallery does not refresh', async () => {
    vi.mocked(getGallery).mockResolvedValue([])
    const { result } = renderGallery()
    await waitFor(() => expect(result.current.isPending).toBe(false))
    focusManager.setFocused(false)

    await advance(10 * MINUTE)

    expect(getGallery).toHaveBeenCalledOnce()
})

test('a photo keeps its first signed link while it is valid, so it does not reload', async () => {
    vi.mocked(getGallery)
        .mockResolvedValueOnce([{ id: 'a', thumbnailUrl: 'a1' }])
        .mockResolvedValueOnce([{ id: 'a', thumbnailUrl: 'a2' }])
        .mockResolvedValueOnce([{ id: 'a', thumbnailUrl: 'a3' }])
        .mockResolvedValue([{ id: 'a', thumbnailUrl: 'a4' }])
    const { result } = renderGallery()
    await waitFor(() => expect(getGallery).toHaveBeenCalledOnce())

    await advance(2 * MINUTE)
    await waitFor(() => expect(getGallery).toHaveBeenCalledTimes(2))
    const afterOneRefresh = result.current.photos[0].thumbnailUrl
    await advance(10 * MINUTE)

    expect(afterOneRefresh).toBe('a1')
    await waitFor(() => expect(result.current.photos[0].thumbnailUrl).not.toBe('a1'))
})
